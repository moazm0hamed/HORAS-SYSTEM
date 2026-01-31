import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFactoryId, errorResponse } from "@/lib/api-utils";
import { startOfDay, subDays, format } from "date-fns";

export async function GET() {
  try {
    const factoryId = getFactoryId();
    const last30Days = [];
    for (let i = 29; i >= 0; i--) {
        last30Days.push(startOfDay(subDays(new Date(), i)));
    }

    // Get daily sales
    const sales = await prisma.sale.findMany({
        where: { factoryId, date: { gte: last30Days[0] } },
        select: { date: true, total: true }
    });

    // Get daily production
    const production = await prisma.productionBatch.findMany({
        where: { factoryId, date: { gte: last30Days[0] } },
        select: { date: true, producedBags: true }
    });

    const chartData = last30Days.map(day => {
        const dayStr = format(day, "yyyy-MM-dd");
        const daySales = sales.filter((s: { date: Date; total: number }) => format(s.date, "yyyy-MM-dd") === dayStr)
                             .reduce((sum: number, s: { total: number }) => sum + s.total, 0);
        const dayProd = production.filter((p: { date: Date; producedBags: number }) => format(p.date, "yyyy-MM-dd") === dayStr)
                                .reduce((sum: number, p: { producedBags: number }) => sum + p.producedBags, 0);
        
        return {
            name: format(day, "MM/dd"),
            sales: daySales,
            production: dayProd
        };
    });

    return NextResponse.json(chartData);
  } catch (error) {
    return errorResponse(error);
  }
}
