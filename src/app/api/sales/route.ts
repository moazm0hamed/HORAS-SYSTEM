import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const itemSchema = z.object({
  productId: z.string(),
  qtyBags: z.number().int().min(1),
  pricePerBag: z.number().min(0),
  discount: z.number().min(0).optional(),
});

const saleSchema = z.object({
  customerId: z.string(),
  date: z.string().optional(),
  items: z.array(itemSchema).min(1),
  paid: z.number().min(0).optional(),
  discountTotal: z.number().min(0).optional(),
});

export async function POST(request: Request) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = saleSchema.parse(body);

    const result = await prisma.$transaction(async (tx) => {
      let itemsTotal = 0;
      const itemsData = [];

      for (const item of data.items) {
        const lineTotal = (item.qtyBags * item.pricePerBag) - (item.discount || 0);
        itemsTotal += lineTotal;
        itemsData.push({
          productId: item.productId,
          qtyBags: item.qtyBags,
          pricePerBag: item.pricePerBag,
          discount: item.discount || 0,
          lineTotal
        });

        await tx.product.update({
             where: { id: item.productId },
             data: { stockBags: { decrement: item.qtyBags } }
        });
      }

      const finalTotal = itemsTotal - (data.discountTotal || 0);
      const paid = data.paid || 0;
      const remaining = finalTotal - paid;
      
      let status: "PAID" | "PARTIAL" | "DUE" | "CREDIT" = "DUE";
      if (remaining <= 0) status = "PAID"; 
      else if (paid > 0) status = "PARTIAL";

      const sale = await tx.sale.create({
        data: {
          factoryId,
          customerId: data.customerId,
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

      return sale;
    });

    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET() {
    try {
        const factoryId = getFactoryId();
        const sales = await prisma.sale.findMany({
            where: { factoryId },
            include: { 
              customer: { select: { name: true } },
              items: {
                include: {
                  product: { select: { name: true } }
                }
              }
            },
            orderBy: { date: 'desc' },
            take: 100
        });

        return NextResponse.json(sales);
    } catch (error) {
        return errorResponse(error);
    }
}
