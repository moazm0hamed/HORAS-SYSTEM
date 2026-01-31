"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { AlertTriangle, TrendingUp, ShoppingBag, Factory, Receipt } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const { data: summary, isLoading: isLoadingSummary } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => fetch("/api/dashboard/summary").then(r => r.json())
  });

  const { data: chartData, isLoading: isLoadingCharts } = useQuery({
    queryKey: ["dashboard-charts"],
    queryFn: () => fetch("/api/dashboard/charts").then(r => r.json())
  });

  if (isLoadingSummary || isLoadingCharts) {
      return <div className="p-8 text-center text-muted-foreground">جاري تحميل البيانات...</div>
  }

  const s = summary?.summary || { totalSales: 0, totalPurchases: 0, totalExpenses: 0, estimatedProfit: 0, totalProduction: 0 };
  const alerts = summary?.alerts || { total: 0, lowStockProducts: 0, lowStockRM: 0 };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">لوحة التحكم</h1>
      
      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-r-4 border-r-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المبيعات (الشهر)</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{s.totalSales.toLocaleString()} ج.م</div>
            <p className="text-xs text-muted-foreground">صافي مبيعات الفواتير</p>
          </CardContent>
        </Card>
        <Card className="border-r-4 border-r-orange-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المشتريات (الشهر)</CardTitle>
            <ShoppingBag className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{s.totalPurchases.toLocaleString()} ج.م</div>
            <p className="text-xs text-muted-foreground">خامات واردة</p>
          </CardContent>
        </Card>
        <Card className="border-r-4 border-r-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">صافي الربح التقديري (الشهر)</CardTitle>
            <Receipt className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{s.estimatedProfit.toLocaleString()} ج.م</div>
            <p className="text-xs text-muted-foreground">المبيعات - (المشتريات + المصروفات)</p>
          </CardContent>
        </Card>
        <Card className="border-r-4 border-r-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إنتاج الفترة (الشهر)</CardTitle>
            <Factory className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{s.totalProduction.toLocaleString()} شيكارة</div>
            <p className="text-xs text-muted-foreground">إجمالي إنتاج الوردية</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts & Alerts */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">حركة المبيعات خلال 30 يوم</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                <Tooltip />
                <Bar dataKey="sales" fill="#3b82f6" radius={[4, 4, 0, 0]} name="المبيعات" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="col-span-3 space-y-4">
           {/* Stock Alerts Card */}
           <Card className="shadow-sm border-red-100 bg-red-50/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2 text-red-700">
                    <AlertTriangle className="h-5 w-5" />
                    تنبيهات المخزون
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-red-200">
                    <span className="text-sm font-medium">منتجات منخفضة</span>
                    <Badge variant="destructive" className="text-lg px-3">{alerts.lowStockProducts}</Badge>
                 </div>
                 <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-red-200">
                    <span className="text-sm font-medium">خامات منخفضة</span>
                    <Badge variant="destructive" className="text-lg px-3">{alerts.lowStockRM}</Badge>
                 </div>
              </CardContent>
           </Card>

           {/* Production Chart Card */}
           <Card className="shadow-sm overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">منحنى الإنتاج اليومي</CardTitle>
              </CardHeader>
              <CardContent className="h-[180px] p-0">
                  <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                          <Tooltip />
                          <Line type="monotone" dataKey="production" stroke="#a855f7" strokeWidth={2} dot={false} name="الإنتاج" />
                      </LineChart>
                  </ResponsiveContainer>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
