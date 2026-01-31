import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    const payment = await prisma.payment.findUnique({
      where: { id: params.id, factoryId },
      include: { customer: true, supplier: true }
    });
    if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    return NextResponse.json(payment);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    // Warning: Simple delete, does not revert allocations as they aren't tracked.
    await prisma.payment.delete({
      where: { id: params.id, factoryId }
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
