import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const productSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب"),
  bagWeightKg: z.number().min(0, "الوزن مطلوب"),
  sellPricePerBag: z.number().min(0, "سعر البيع مطلوب"),
  costPerBag: z.number().min(0).optional(),
  minStockBags: z.number().min(0).optional(),
  stockBags: z.number().int().optional(), 
});

export async function GET(_request: Request) {

  try {
    const factoryId = getFactoryId();
    const products = await prisma.product.findMany({
      where: { factoryId, statusActive: true },
      orderBy: { name: 'asc' }
    });

    return NextResponse.json(products);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = productSchema.parse(body);

    const product = await prisma.product.create({
      data: {
        ...data,
        factoryId,
        costPerBag: data.costPerBag || 0,
        minStockBags: data.minStockBags || 0,
        stockBags: data.stockBags || 0,
      }
    });

    return NextResponse.json(product);
  } catch (error) {
    return errorResponse(error);
  }
}
