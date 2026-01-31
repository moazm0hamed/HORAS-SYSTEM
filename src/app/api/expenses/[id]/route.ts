import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const updateSchema = z.object({
  category: z.string().optional(),
  amount: z.number().optional(),
  date: z.string().optional(),
  description: z.string().optional(),
});

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    const expense = await prisma.expense.findUnique({
      where: { id: params.id, factoryId }
    });
    if (!expense) return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    return NextResponse.json(expense);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = updateSchema.parse(body);

    const expense = await prisma.expense.update({
      where: { id: params.id, factoryId },
      data: {
        ...data,
        date: data.date ? new Date(data.date) : undefined,
      }
    });

    return NextResponse.json(expense);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    await prisma.expense.delete({
      where: { id: params.id, factoryId }
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
