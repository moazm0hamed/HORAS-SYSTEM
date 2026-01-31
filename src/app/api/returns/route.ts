import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const returnSchema = z.object({
  customerId: z.string(),
  productId: z.string(),
  qtyBags: z.number().int().min(1),
  reason: z.string().optional(),
  date: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = returnSchema.parse(body);

    const result = await prisma.$transaction(async (tx) => {
        // Increase product stock
        await tx.product.update({
            where: { id: data.productId },
            data: { stockBags: { increment: data.qtyBags } }
        });

        // Create return record
        const customerReturn = await tx.customerReturn.create({
            data: {
                factoryId,
                customerId: data.customerId,
                productId: data.productId,
                qtyBags: data.qtyBags,
                reason: data.reason,
                date: data.date ? new Date(data.date) : new Date(),
            },
            include: { 
                product: { select: { name: true } },
                customer: { select: { name: true } }
            }
        });

        return customerReturn;
    });

    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET() {
    try {
        const factoryId = getFactoryId();
        const returns = await prisma.customerReturn.findMany({
            where: { factoryId },
            include: { 
                product: { select: { name: true } },
                customer: { select: { name: true } }
            },
            orderBy: { date: 'desc' },
            take: 100
        });
        return NextResponse.json(returns);
    } catch (error) {
        return errorResponse(error);
    }
}

