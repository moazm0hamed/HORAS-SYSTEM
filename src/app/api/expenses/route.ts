import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const expenseSchema = z.object({
  category: z.string().min(1),
  amount: z.number().min(0.01),
  date: z.string().optional(),
  description: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = expenseSchema.parse(body);

    const expense = await prisma.expense.create({
      data: {
        factoryId,
        category: data.category,
        amount: data.amount,
        date: data.date ? new Date(data.date) : new Date(),
        description: data.description,
      }
    });

    return NextResponse.json(expense);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET() {
    try {
        const factoryId = getFactoryId();
        const expenses = await prisma.expense.findMany({
            where: { factoryId },
            orderBy: { date: 'desc' },
            take: 100
        });
        return NextResponse.json(expenses);
    } catch (error) {
        return errorResponse(error);
    }
}
