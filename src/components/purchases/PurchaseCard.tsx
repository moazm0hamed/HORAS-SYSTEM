import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { Purchase } from "@/types";

export function PurchaseCard({ purchase, onView, onDelete }: { purchase: Purchase; onView: () => void; onDelete: () => void }) {
  const statusColor: Record<string, "default" | "secondary" | "destructive"> = {
    PAID: "default",
    PARTIAL: "secondary",
    DUE: "destructive",
  };

  const statusLabel = {
    PAID: "مدفوع",
    PARTIAL: "مدفوع جزئياً",
    DUE: "آجل/مستحق",
  };

  return (
    <Card className="hover:shadow-md transition-shadow relative overflow-hidden group border-muted-foreground/20">
      <CardHeader className="pb-2">
         <div className="flex justify-between items-start">
            <CardTitle className="text-sm font-bold truncate">{purchase.supplier.name}</CardTitle>
            <div className="flex gap-1">
              <Badge variant={statusColor[purchase.status] || "default"}>
                  {statusLabel[purchase.status as keyof typeof statusLabel]}
              </Badge>
              <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" onClick={onDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
         </div>
         <p className="text-xs text-muted-foreground">{new Date(purchase.date).toLocaleDateString("ar-EG")}</p>
      </CardHeader>
      <CardContent className="pb-2 text-sm">
         <div className="flex justify-between py-1">
             <span className="text-muted-foreground">الإجمالي:</span>
             <span className="font-bold">{purchase.total.toLocaleString()}</span>
         </div>
         <div className="flex justify-between py-1">
             <span className="text-muted-foreground">المدفوع:</span>
             <span className="text-green-600 font-bold">{purchase.paid.toLocaleString()}</span>
         </div>
         <div className="flex justify-between py-1 border-t mt-1">
             <span className="text-muted-foreground">المتبقي:</span>
             <span className={`font-bold ${purchase.remaining > 0 ? "text-red-500" : ""}`}>{purchase.remaining.toLocaleString()}</span>
         </div>
      </CardContent>
      <CardFooter className="pt-2">
         <Button variant="ghost" className="w-full border h-8 text-xs" onClick={onView}>تفاصيل الفاتورة</Button>
      </CardFooter>
    </Card>
  )
}
