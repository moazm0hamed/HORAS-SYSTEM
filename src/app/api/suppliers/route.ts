import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const supplierSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب"),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET() {
  try {
    const factoryId = getFactoryId();
    
    const suppliers = await prisma.supplier.findMany({
      where: { factoryId, statusActive: true },

      include: {
        purchases: {
          select: { total: true, remaining: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const data = suppliers.map(s => {
      const totalPurchases = s.purchases.reduce((sum, p) => sum + p.total, 0);
      const totalRemaining = s.purchases.reduce((sum, p) => sum + p.remaining, 0);
      const totalPaid = totalPurchases - totalRemaining; 
      
      return {
        id: s.id,
        name: s.name,
        phone: s.phone,
        address: s.address,
        notes: s.notes,
        statusActive: s.statusActive,
        totalPurchases,
        totalPaid,
        totalRemaining
      };
    });

    return NextResponse.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const factoryId = getFactoryId();
    const body = await request.json();
    const data = supplierSchema.parse(body);

    const supplier = await prisma.supplier.create({
      data: {
        ...data,
        factoryId,
      }
    });

    return NextResponse.json(supplier);
  } catch (error) {
    return errorResponse(error);
  }
}
