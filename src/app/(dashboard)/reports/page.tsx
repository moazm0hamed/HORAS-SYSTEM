"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Printer } from "lucide-react";

export default function ReportsPage() {
  const [fromDate, setFromDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
  const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);

  const { data: summary } = useQuery({
    queryKey: ["reports-summary", fromDate, toDate],
    queryFn: async () => {
        // I'll reuse the dashboard summary but with date filters if implemented
        // For now, I'll fetch data from individual APIs if needed or just provide a summary
        const res = await fetch(`/api/dashboard/summary?from=${fromDate}&to=${toDate}`);
        return res.json();
    }
  });

  const handlePrint = () => {
      window.print();
  };

  return (
    <div className="space-y-6 print:p-0">
      <div className="flex justify-between items-center print:hidden">
        <h1 className="text-2xl font-bold">تقارير النظام</h1>
        <Button onClick={handlePrint}>
            <Printer className="ml-2 h-4 w-4" />
            طباعة / تصدير PDF
        </Button>
      </div>

      {/* Filters */}
      <Card className="print:hidden">
         <CardHeader>
             <CardTitle className="text-sm">تحديد الفترة</CardTitle>
         </CardHeader>
         <CardContent className="flex gap-4">
             <div className="space-y-1 flex-1">
                 <label className="text-xs text-muted-foreground">من تاريخ</label>
                 <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
             </div>
             <div className="space-y-1 flex-1">
                 <label className="text-xs text-muted-foreground">إلى تاريخ</label>
                 <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
             </div>
         </CardContent>
      </Card>

      {/* Report View */}
      <div id="report-content" className="space-y-6">
          <div className="hidden print:block text-center mb-8 border-b pb-4">
              <h1 className="text-3xl font-bold">كشف حساب HORAS FACTORY</h1>
              <p className="text-muted-foreground">الفترة من {fromDate} إلى {toDate}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <ReportCard title="إجمالي المبيعات" value={summary?.summary?.totalSales || 0} color="blue" />
              <ReportCard title="إجمالي المشتريات" value={summary?.summary?.totalPurchases || 0} color="orange" />
              <ReportCard title="إجمالي المصروفات" value={summary?.summary?.totalExpenses || 0} color="red" />
              <ReportCard title="صافي الربح التقديري" value={summary?.summary?.estimatedProfit || 0} color="green" />
              <ReportCard title="إجمالي الإنتاج (شيكارة)" value={summary?.summary?.totalProduction || 0} color="purple" />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
               <Card>
                   <CardHeader>
                       <CardTitle className="text-lg">توزيع المخزون</CardTitle>
                   </CardHeader>
                   <CardContent>
                       <div className="space-y-2">
                           <div className="flex justify-between p-2 bg-muted/20 rounded">
                               <span>تنبيهات منتجات منخفضة</span>
                               <span className="font-bold">{summary?.alerts?.lowStockProducts}</span>
                           </div>
                           <div className="flex justify-between p-2 bg-muted/20 rounded">
                               <span>تنبيهات خامات منخفضة</span>
                               <span className="font-bold">{summary?.alerts?.lowStockRM}</span>
                           </div>
                       </div>
                   </CardContent>
               </Card>
               {/* Note for User */}
               <Card className="print:hidden">
                   <CardContent className="pt-6">
                       <p className="text-sm text-yellow-700 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                           💡 يمكنك استخراج أي تقرير بصيغة PDF عن طريق الضغط على زر &quot;طباعة&quot; واختيار &quot;Save as PDF&quot; من خيارات الطباعة في المتصفح. 
                           هذه الطريقة تضمن ظهور الجداول والرسومات بشكل احترافي.
                       </p>
                   </CardContent>
               </Card>
          </div>
      </div>
    </div>
  );
}

function ReportCard({ title, value, color }: { title: string, value: number, color: string }) {
    const colors = {
        blue: "border-r-blue-500 bg-blue-50/10",
        orange: "border-r-orange-500 bg-orange-50/10",
        red: "border-r-red-500 bg-red-50/10",
        green: "border-r-green-500 bg-green-50/10",
        purple: "border-r-purple-500 bg-purple-50/10",
    };
    return (
        <Card className={`border-r-4 ${colors[color as keyof typeof colors]}`}>
            <CardHeader className="pb-1">
                <CardTitle className="text-xs font-medium text-muted-foreground">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value.toLocaleString()}</div>
            </CardContent>
        </Card>
    );
}
