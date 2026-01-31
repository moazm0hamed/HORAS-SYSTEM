import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().optional(),
  bagWeightKg: z.number().optional(),
  sellPricePerBag: z.number().optional(),
  costPerBag: z.number().optional(),
  minStockBags: z.number().optional(),
  stockBags: z.number().int().optional(),
});

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = updateSchema.parse(body);

    const product = await prisma.product.update({
      where: { id: params.id, factoryId },
      data
    });

    return NextResponse.json(product);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    const product = await prisma.product.findUnique({
      where: { id: params.id, factoryId }
    });

    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(product);
  } catch (error) {
    return errorResponse(error);
  }
}
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    
    // Try to hard delete first
    try {
      await prisma.product.delete({
        where: { id: params.id, factoryId }
      });
      return NextResponse.json({ success: true, deleted: true });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        // If it has relations, just deactivate it
        await prisma.product.update({
          where: { id: params.id, factoryId },
          data: { statusActive: false }
        });
        return NextResponse.json({ 
          success: true, 
          deleted: false, 
          message: "تم إلغاء تفعيل المنتج بدلاً من الحذف لوجود سجلات مرتبطة به." 
        });
      }
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
