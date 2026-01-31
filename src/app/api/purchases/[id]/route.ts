import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    const purchase = await prisma.purchase.findUnique({
      where: { id: params.id, factoryId },
      include: {
        supplier: true,
        items: {
          include: { rawMaterial: true }
        }
      }
    });

    if (!purchase) return NextResponse.json({ error: "Purchase not found" }, { status: 404 });
    return NextResponse.json(purchase);
  } catch (error) {
    return errorResponse(error);
  }
}
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();

    await prisma.$transaction(async (tx) => {
      const purchase = await tx.purchase.findUnique({
        where: { id: params.id, factoryId },
        include: { items: true }
      });

      if (!purchase) throw new Error("Purchase not found");

      // Revert raw material stock and cost
      for (const item of purchase.items) {
        const rm = await tx.rawMaterial.findUnique({ where: { id: item.rawMaterialId } });
        if (rm) {
          const currentStock = rm.stockKg;
          const currentAvgCost = rm.avgCostPerKg;
          const revertedStock = currentStock - item.qtyKg;
          
          let revertedAvgCost = currentAvgCost;
          if (revertedStock > 0) {
            const currentTotalCost = currentStock * currentAvgCost;
            const itemTotalCost = item.qtyKg * item.pricePerKg;
            revertedAvgCost = (currentTotalCost - itemTotalCost) / revertedStock;
          }

          await tx.rawMaterial.update({
            where: { id: item.rawMaterialId },
            data: {
              stockKg: revertedStock,
              avgCostPerKg: Math.max(0, revertedAvgCost)
            }
          });
        }
      }

      // Delete items and purchase
      await tx.purchaseItem.deleteMany({ where: { purchaseId: params.id } });
      await tx.purchase.delete({ where: { id: params.id } });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
