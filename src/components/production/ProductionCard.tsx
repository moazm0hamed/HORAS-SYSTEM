import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProductionBatch } from "@/types";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProductionCard({ batch, onDelete }: { batch: ProductionBatch, onDelete: () => void }) {
  return (
    <Card className="hover:shadow-md transition-shadow relative group">
      <CardHeader className="pb-2">
         <div className="flex justify-between items-start">
            <CardTitle className="text-sm font-bold truncate">{batch.product.name}</CardTitle>
            <div className="flex gap-1 items-center">
                <Badge variant={batch.shift === "DAY" ? "outline" : "secondary"}>
                    {batch.shift === "DAY" ? "🌞 وردية نهار" : "🌜 وردية ليل"}
                </Badge>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:bg-red-50 transition-colors" onClick={onDelete}>
                   <Trash2 className="h-4 w-4" />
                </Button>
            </div>
         </div>
         <p className="text-xs text-muted-foreground">{new Date(batch.date).toLocaleDateString("ar-EG")}</p>
      </CardHeader>
      <CardContent className="pb-2 text-sm">
         <div className="flex justify-between py-1 bg-green-50 rounded px-2">
             <span className="text-muted-foreground">الإنتاج:</span>
             <span className="font-bold text-green-700">{batch.producedBags} شيكارة</span>
         </div>
         <div className="flex justify-between py-1 px-2 border-t mt-1">
             <span className="text-muted-foreground">الهالك:</span>
             <span className={`font-bold ${batch.wasteKg > 0 ? "text-orange-600" : ""}`}>
                {batch.wasteKg.toFixed(1)} كجم 
                <span className="text-[10px] mr-1 text-muted-foreground">
                    ({batch.consumedKg > 0 ? ((batch.wasteKg / batch.consumedKg) * 100).toFixed(1) : 0}%)
                </span>
             </span>
         </div>
         <div className="flex justify-between py-1 px-2">
             <span className="text-muted-foreground">إجمالي الخام:</span>
             <span className="font-bold">{batch.consumedKg.toFixed(1)} كجم</span>
         </div>
         <div className="flex justify-between py-1 px-2 border-t mt-1 text-xs">
             <span className="text-muted-foreground">الطاقم:</span>
             <span>{batch.operatorName} / {batch.assistantName}</span>
         </div>
      </CardContent>
    </Card>
  )
}
