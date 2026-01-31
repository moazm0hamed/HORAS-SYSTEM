import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const paymentSchema = z.object({
  type: z.enum(["FROM_CUSTOMER", "TO_SUPPLIER"]),
  entityId: z.string(), 
  method: z.enum(["CASH", "VODAFONE_CASH", "BANK"]),
  amount: z.number().min(0.01),
  date: z.string().optional(),
  note: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = paymentSchema.parse(body);

    const result = await prisma.$transaction(async (tx) => {
        let remainingToAllocate = data.amount;

        if (data.type === "FROM_CUSTOMER") {
            const sales = await tx.sale.findMany({
                where: { factoryId, customerId: data.entityId, OR: [{ status: "DUE" }, { status: "PARTIAL" }] },
                orderBy: { date: "asc" }
            });

            for (const sale of sales) {
                if (remainingToAllocate <= 0) break;

                const needed = sale.remaining;
                const allocation = Math.min(needed, remainingToAllocate);
                
                const newPaid = sale.paid + allocation;
                const newRemaining = sale.remaining - allocation;
                let newStatus = sale.status;
                if (newRemaining <= 0.01) newStatus = "PAID"; // Tolerance
                else newStatus = "PARTIAL";

                await tx.sale.update({
                    where: { id: sale.id },
                    data: { paid: newPaid, remaining: newRemaining, status: newStatus }
                });

                remainingToAllocate -= allocation;
            }
        } else {
            const purchases = await tx.purchase.findMany({
                where: { factoryId, supplierId: data.entityId, OR: [{ status: "DUE" }, { status: "PARTIAL" }] },
                orderBy: { date: "asc" }
            });

            for (const purchase of purchases) {
                if (remainingToAllocate <= 0) break;

                const needed = purchase.remaining;
                const allocation = Math.min(needed, remainingToAllocate);
                
                const newPaid = purchase.paid + allocation;
                const newRemaining = purchase.remaining - allocation;
                let newStatus = purchase.status;
                if (newRemaining <= 0.01) newStatus = "PAID";
                else newStatus = "PARTIAL";

                await tx.purchase.update({
                    where: { id: purchase.id },
                    data: { paid: newPaid, remaining: newRemaining, status: newStatus }
                });

                remainingToAllocate -= allocation;
            }
        }

        const payment = await tx.payment.create({
            data: {
                factoryId,
                type: data.type,
                customerId: data.type === "FROM_CUSTOMER" ? data.entityId : undefined,
                supplierId: data.type === "TO_SUPPLIER" ? data.entityId : undefined,
                method: data.method,
                amount: data.amount,
                date: data.date ? new Date(data.date) : new Date(),
                note: data.note
            }
        });

        return payment;
    });

    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET() {
    try {
        const factoryId = getFactoryId();
        const payments = await prisma.payment.findMany({
            where: { factoryId },
            include: { customer: { select: { name: true } }, supplier: { select: { name: true } } },
            orderBy: { date: 'desc' },
            take: 100
        });
        return NextResponse.json(payments);
    } catch (error) {
        return errorResponse(error);
    }
}
