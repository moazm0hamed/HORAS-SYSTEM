import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const customerSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب"),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET() {
  try {
    const factoryId = getFactoryId();
    
    const customers = await prisma.customer.findMany({
      where: { factoryId, statusActive: true },

      include: {
        sales: {
          select: { total: true, remaining: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const data = customers.map(c => {
      const totalSales = c.sales.reduce((sum, s) => sum + s.total, 0);
      const totalRemaining = c.sales.reduce((sum, s) => sum + s.remaining, 0);
      const totalPaid = totalSales - totalRemaining; 
      
      return {
        id: c.id,
        name: c.name,
        phone: c.phone,
        address: c.address,
        notes: c.notes,
        statusActive: c.statusActive,
        totalSales,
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
    const data = customerSchema.parse(body);

    const customer = await prisma.customer.create({
      data: {
        ...data,
        factoryId,
      }
    });

    return NextResponse.json(customer);
  } catch (error) {
    return errorResponse(error);
  }
}
