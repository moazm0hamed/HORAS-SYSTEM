import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().optional(),
  stockKg: z.number().optional(),
  minStockKg: z.number().optional(),
  avgCostPerKg: z.number().optional(),
});

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = updateSchema.parse(body);

    const item = await prisma.rawMaterial.update({
      where: { id: params.id, factoryId },
      data
    });

    return NextResponse.json(item);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    const item = await prisma.rawMaterial.findUnique({
      where: { id: params.id, factoryId }
    });

    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error) {
    return errorResponse(error);
  }
}
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    
    // Try to hard delete first
    try {
      await prisma.rawMaterial.delete({
        where: { id: params.id, factoryId }
      });
      return NextResponse.json({ success: true, deleted: true });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        // If it has relations, just deactivate it
        await prisma.rawMaterial.update({
          where: { id: params.id, factoryId },
          data: { statusActive: false }
        });
        return NextResponse.json({ 
          success: true, 
          deleted: false, 
          message: "تم إلغاء تفعيل الخامة بدلاً من الحذف لوجود سجلات مرتبطة بها." 
        });
      }
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
