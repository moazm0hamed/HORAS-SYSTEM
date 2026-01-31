import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { RawMaterial } from "@/types";

export function RawMaterialCard({ material, onEdit, onDelete }: { material: RawMaterial; onEdit: () => void; onDelete: () => void }) {
  const totalValue = material.stockKg * material.avgCostPerKg;
  const isLowStock = material.stockKg <= material.minStockKg;

  return (
    <Card className={`hover:shadow-md transition-shadow relative overflow-hidden group border-muted-foreground/20 ${isLowStock ? 'border-red-300 bg-red-50/30' : ''}`}>
      <CardHeader className="pb-2">
         <div className="flex justify-between items-start">
            <CardTitle className="text-lg font-bold">{material.name}</CardTitle>
            <div className="flex gap-1">
              {isLowStock ? (
                  <Badge variant="destructive">مخزون منخفض</Badge>
              ) : (
                  <Badge variant="outline">متوفر</Badge>
              )}
              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:bg-red-50 transition-colors" onClick={onDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
         </div>
         <p className="text-sm text-muted-foreground">خام إنتاج</p>
      </CardHeader>
      <CardContent className="pb-2">
         <div className="text-center text-sm border-t pt-3 mt-2">
             <div className="flex justify-between items-center mb-2">
                <span className="text-muted-foreground">متوسط التكلفة</span>
                <span className="font-bold">{material.avgCostPerKg.toFixed(2)} ج.م / كجم</span>
             </div>
         </div>
         <div className="mt-2 flex justify-between items-end bg-accent/30 p-2 rounded">
             <div>
                <span className="text-[10px] text-muted-foreground block">الرصيد الحالي</span>
                <span className={`font-bold text-xl ${isLowStock ? "text-red-600" : ""}`}>{material.stockKg} كجم</span>
             </div>
             <div className="text-left">
                <span className="text-[10px] text-muted-foreground block">القيمة الإجمالية</span>
                <span className="font-bold">{totalValue.toLocaleString()} ج.م</span>
             </div>
         </div>
      </CardContent>
      <CardFooter className="pt-2">
         <Button variant="ghost" className="w-full border" onClick={onEdit}>تعديل البيانات</Button>
      </CardFooter>
    </Card>
  )
}
