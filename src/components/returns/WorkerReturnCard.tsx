"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { CustomerReturn } from "@/types";

export function CustomerReturnCard({ record, onDelete }: { record: CustomerReturn; onDelete: () => void }) {

  return (
    <Card className="hover:shadow-md transition-shadow relative group border-orange-200 bg-orange-50/10">
      <CardHeader className="pb-2">
         <div className="flex justify-between items-start">
            <CardTitle className="text-sm font-bold truncate">{record.product.name}</CardTitle>
            <div className="flex gap-1">
               <Badge variant="outline" className="border-orange-500 text-orange-600 font-bold">مرتجع عميل</Badge>
               <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:bg-red-50 transition-colors" onClick={onDelete}>
                 <Trash2 className="h-4 w-4" />
               </Button>
            </div>
         </div>
         <p className="text-xs text-muted-foreground">{new Date(record.date).toLocaleDateString("ar-EG")}</p>
      </CardHeader>
      <CardContent className="pb-2 text-sm">
         <div className="flex justify-between py-1 bg-white rounded px-2 border mb-2">
             <span className="text-muted-foreground">الكمية:</span>
             <span className="font-bold text-orange-700">{record.qtyBags} شيكارة</span>
         </div>
         <div className="flex flex-col gap-1 px-1">
             <p className="text-[10px] text-muted-foreground">اسم العميل:</p>
             <p className="font-medium text-xs">{record.customer.name}</p>
         </div>

         {record.reason && (
             <div className="mt-2 text-[10px] text-muted-foreground bg-muted/20 p-1 rounded italic">
                 {record.reason}
             </div>
         )}
      </CardContent>
    </Card>
  );
}
