import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const rawMaterialSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب"),
  stockKg: z.number().min(0).optional(),
  minStockKg: z.number().min(0).optional(),
  avgCostPerKg: z.number().min(0).optional(),
});

export async function GET() {
  try {
    const factoryId = getFactoryId();
    const items = await prisma.rawMaterial.findMany({
      where: { factoryId, statusActive: true },
      orderBy: { name: 'asc' }
    });

    return NextResponse.json(items);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = rawMaterialSchema.parse(body);

    const item = await prisma.rawMaterial.create({
      data: {
        ...data,
        factoryId,
        stockKg: data.stockKg || 0,
        minStockKg: data.minStockKg || 0,
        avgCostPerKg: data.avgCostPerKg || 0,
      }
    });

    return NextResponse.json(item);
  } catch (error) {
    return errorResponse(error);
  }
}
