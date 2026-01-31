import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    
    await prisma.$transaction(async (tx) => {
      const batch = await tx.productionBatch.findUnique({
        where: { id: params.id, factoryId }
      });

      if (!batch) throw new Error("Batch not found");

      // Revert stock: decrease product stock, increase raw material stock
      await tx.product.update({
        where: { id: batch.productId },
        data: { stockBags: { decrement: batch.producedBags } }
      });

      await tx.rawMaterial.update({
        where: { id: batch.rawMaterialId },
        data: { stockKg: { increment: batch.consumedKg } }
      });

      // Delete the batch
      await tx.productionBatch.delete({
        where: { id: params.id }
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
