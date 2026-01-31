import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const factoryId = getFactoryId();
    
    await prisma.$transaction(async (tx) => {
      const record = await tx.customerReturn.findUnique({
        where: { id: params.id, factoryId }
      });

      if (!record) throw new Error("Record not found");

      // Revert product stock (decrement)
      await tx.product.update({
        where: { id: record.productId },
        data: { stockBags: { decrement: record.qtyBags } }
      });

      // Delete the record
      await tx.customerReturn.delete({
        where: { id: params.id }
      });
    });


    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
