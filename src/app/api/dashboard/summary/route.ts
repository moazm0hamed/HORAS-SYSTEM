import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { startOfMonth, endOfMonth } from "date-fns";

export async function GET(request: Request) {
  try {
    const factoryId = getFactoryId();
    const now = new Date();
    const start = startOfMonth(now);
    const end = endOfMonth(now);

    const [sales, purchases, expenses, production, lowStockProducts, lowStockRM] = await Promise.all([
      prisma.sale.aggregate({
        where: { factoryId, date: { gte: start, lte: end } },
        _sum: { total: true }
      }),
      prisma.purchase.aggregate({
        where: { factoryId, date: { gte: start, lte: end } },
        _sum: { total: true }
      }),
      prisma.expense.aggregate({
        where: { factoryId, date: { gte: start, lte: end } },
        _sum: { amount: true }
      }),
      prisma.productionBatch.aggregate({
        where: { factoryId, date: { gte: start, lte: end } },
        _sum: { producedBags: true }
      }),
      prisma.product.count({
        where: { factoryId, stockBags: { lte: prisma.product.fields.minStockBags } }
      }),
      prisma.rawMaterial.count({
        where: { factoryId, stockKg: { lte: prisma.rawMaterial.fields.minStockKg } }
      })
    ]);

    const totalSales = sales._sum.total || 0;
    const totalPurchases = purchases._sum.total || 0;
    const totalExpenses = expenses._sum.amount || 0;
    const estimatedProfit = totalSales - totalPurchases - totalExpenses;

    return NextResponse.json({
      summary: {
        totalSales,
        totalPurchases,
        totalExpenses,
        estimatedProfit,
        totalProduction: production._sum.producedBags || 0,
      },
      alerts: {
        lowStockProducts,
        lowStockRM,
        total: lowStockProducts + lowStockRM
      }
    });
  } catch (error) {
    return errorResponse(error);
  }
}
