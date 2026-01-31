import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const itemSchema = z.object({
  rawMaterialId: z.string(),
  qtyKg: z.number().min(0.01),
  pricePerKg: z.number().min(0),
  discount: z.number().min(0).optional(),
});

const purchaseSchema = z.object({
  supplierId: z.string(),
  date: z.string().optional(),
  items: z.array(itemSchema).min(1),
  paid: z.number().min(0).optional(),
  discountTotal: z.number().min(0).optional(),
});

export async function POST(request: Request) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = purchaseSchema.parse(body);

    const result = await prisma.$transaction(async (tx) => {
      let itemsTotal = 0;
      const itemsData = [];

      for (const item of data.items) {
        const lineTotal = (item.qtyKg * item.pricePerKg) - (item.discount || 0);
        itemsTotal += lineTotal;
        itemsData.push({
          rawMaterialId: item.rawMaterialId,
          qtyKg: item.qtyKg,
          pricePerKg: item.pricePerKg,
          discount: item.discount || 0,
          lineTotal
        });

        const rm = await tx.rawMaterial.findUnique({ where: { id: item.rawMaterialId } });
        if (!rm) throw new Error(`Raw Material ${item.rawMaterialId} not found`);

        const oldStock = rm.stockKg;
        const oldCost = rm.avgCostPerKg;
        const newStock = oldStock + item.qtyKg;
        
        let newAvgCost = oldCost;
        if (newStock > 0) {
            newAvgCost = ((oldStock * oldCost) + (item.qtyKg * item.pricePerKg)) / newStock;
        }

        await tx.rawMaterial.update({
             where: { id: item.rawMaterialId },
             data: { 
                 stockKg: newStock,
                 avgCostPerKg: newAvgCost
             }
        });
      }

      const finalTotal = itemsTotal - (data.discountTotal || 0);
      const paid = data.paid || 0;
      const remaining = finalTotal - paid;
      
      let status: "PAID" | "PARTIAL" | "DUE" = "DUE";
      if (remaining <= 0) status = "PAID";
      else if (paid > 0) status = "PARTIAL";

      const purchase = await tx.purchase.create({
        data: {
          factoryId,
          supplierId: data.supplierId,
          date: data.date ? new Date(data.date) : new Date(),
          total: finalTotal,
          discountTotal: data.discountTotal || 0,
          paid: paid,
          remaining: remaining,
          status: status,
          items: {
            create: itemsData
          }
        },
        include: { items: true }
      });

      return purchase;
    });

    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET() {
    try {
        const factoryId = getFactoryId();
        const purchases = await prisma.purchase.findMany({
            where: { factoryId },
            include: { 
              supplier: { select: { name: true } },
              items: {
                include: {
                  rawMaterial: { select: { name: true } }
                }
              }
            },
            orderBy: { date: 'desc' },
            take: 100
        });

        return NextResponse.json(purchases);
    } catch (error) {
        return errorResponse(error);
    }
}
