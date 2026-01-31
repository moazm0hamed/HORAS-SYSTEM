import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    const sale = await prisma.sale.findUnique({
      where: { id: params.id, factoryId },
      include: {
        customer: true,
        items: {
          include: { product: true }
        }
      }
    });

    if (!sale) return NextResponse.json({ error: "Sale not found" }, { status: 404 });
    return NextResponse.json(sale);
  } catch (error) {
    return errorResponse(error);
  }
}
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    
    await prisma.$transaction(async (tx) => {
      const sale = await tx.sale.findUnique({
        where: { id: params.id, factoryId },
        include: { items: true }
      });

      if (!sale) throw new Error("Sale not found");

      // Revert product stock
      for (const item of sale.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockBags: { increment: item.qtyBags } }
        });
      }

      // Delete items and sale
      await tx.saleItem.deleteMany({ where: { saleId: params.id } });
      await tx.sale.delete({ where: { id: params.id } });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
