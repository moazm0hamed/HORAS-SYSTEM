import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const productionSchema = z.object({
  shift: z.enum(["DAY", "NIGHT"]),
  operatorName: z.string().min(1),
  assistantName: z.string().min(1),
  productId: z.string(),
  rawMaterialId: z.string(),
  spoolWeightKg: z.number().min(0).optional(), 
  producedBags: z.number().int().min(1),
  wasteKg: z.number().min(0).optional(),
  date: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = productionSchema.parse(body);

    const result = await prisma.$transaction(async (tx) => {
        // 1. Get Product & Raw Material
        const product = await tx.product.findUnique({ where: { id: data.productId } });
        const rawMaterial = await tx.rawMaterial.findUnique({ where: { id: data.rawMaterialId } });

        if (!product || !rawMaterial) throw new Error("Product or Raw Material not found");

        // 2. Calculate Consumption
        // Consumption = (Bags * Weight per bag) + Waste
        const producedWeight = data.producedBags * product.bagWeightKg;
        const consumedKg = producedWeight + (data.wasteKg || 0);

        // 3. Update Raw Material Stock
        if (rawMaterial.stockKg < consumedKg) {
             throw new Error(`Not enough raw material stock. Needed: ${consumedKg}kg, Available: ${rawMaterial.stockKg}kg`);
        }

        await tx.rawMaterial.update({
            where: { id: rawMaterial.id },
            data: { stockKg: { decrement: consumedKg } }
        });

        // 4. Calculate New Cost per Bag
        // Current value
        const currentStockBags = product.stockBags;
        const currentCostPerBag = product.costPerBag;
        const currentTotalValue = currentStockBags * currentCostPerBag;

        // New production value based on Raw Material Cost
        // We assume cost of production is mainly raw material cost here (simplified)
        // Cost of this batch = Consumed Kg * Raw Material Avg Cost
        const batchCostTotal = consumedKg * rawMaterial.avgCostPerKg;
        
        const newStockBags = currentStockBags + data.producedBags;
        const newTotalValue = currentTotalValue + batchCostTotal;
        const newCostPerBag = newStockBags > 0 ? newTotalValue / newStockBags : 0;

        // 5. Update Product Stock & Cost
        await tx.product.update({
            where: { id: product.id },
            data: { 
                stockBags: { increment: data.producedBags },
                costPerBag: newCostPerBag
            }
        });

        // 6. Create Production Record
        const production = await tx.productionBatch.create({
            data: {
                factoryId,
                shift: data.shift,
                operatorName: data.operatorName,
                assistantName: data.assistantName,
                productId: data.productId,
                rawMaterialId: data.rawMaterialId,
                spoolWeightKg: data.spoolWeightKg || 0,
                producedBags: data.producedBags,
                consumedKg: consumedKg,
                wasteKg: data.wasteKg || 0,
                date: data.date ? new Date(data.date) : new Date(),
            }
        });

        return production;
    });

    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET() {
    try {
        const factoryId = getFactoryId();
        const production = await prisma.productionBatch.findMany({
            where: { factoryId },
            include: { 
                product: { select: { name: true } }, 
                rawMaterial: { select: { name: true } } 
            },
            orderBy: { date: 'desc' },
            take: 100
        });
        return NextResponse.json(production);
    } catch (error) {
        return errorResponse(error);
    }
}
