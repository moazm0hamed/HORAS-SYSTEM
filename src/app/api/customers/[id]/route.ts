import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  statusActive: z.boolean().optional(),
});

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = updateSchema.parse(body);

    const customer = await prisma.customer.update({
      where: { id: params.id, factoryId },
      data
    });

    return NextResponse.json(customer);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    const customer = await prisma.customer.findUnique({
      where: { id: params.id, factoryId },
      include: {
        sales: {
          orderBy: { date: 'desc' },
          include: {
            items: {
              include: { product: true }
            }
          }
        },
        payments: {
          orderBy: { date: 'desc' },
        }
      }
    });

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json(customer);
  } catch (error) {
    return errorResponse(error);
  }
}
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    
    // Try to hard delete first
    try {
      await prisma.customer.delete({
        where: { id: params.id, factoryId }
      });
      return NextResponse.json({ success: true, deleted: true });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        // If it has relations, just deactivate it
        await prisma.customer.update({
          where: { id: params.id, factoryId },
          data: { statusActive: false }
        });
        return NextResponse.json({ 
          success: true, 
          deleted: false, 
          message: "تم إلغاء تفعيل العميل بدلاً من الحذف لوجود سجلات مرتبطة به." 
        });
      }
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}

