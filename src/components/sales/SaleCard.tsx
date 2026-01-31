import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { Sale } from "@/types";

export function SaleCard({ sale, onView, onDelete }: { sale: Sale; onView: () => void; onDelete: () => void }) {
  const statusColor: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    PAID: "default",
    PARTIAL: "secondary",
    DUE: "destructive",
    CREDIT: "outline"
  };

  const statusLabel = {
    PAID: "مدفوع",
    PARTIAL: "مدفوع جزئياً",
    DUE: "آجل/مستحق",
    CREDIT: "دائن"
  };

  return (
    <Card className="hover:shadow-md transition-shadow relative overflow-hidden group border-muted-foreground/20">
      <CardHeader className="pb-2">
         <div className="flex justify-between items-start">
            <CardTitle className="text-sm font-bold truncate">{sale.customer.name}</CardTitle>
            <div className="flex gap-1">
              <Badge variant={statusColor[sale.status] || "default"}>
                  {statusLabel[sale.status as keyof typeof statusLabel]}
              </Badge>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:bg-red-50 transition-colors" onClick={onDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
         </div>
         <p className="text-xs text-muted-foreground">{new Date(sale.date).toLocaleDateString("ar-EG")}</p>
      </CardHeader>
      <CardContent className="pb-2 text-sm">
         <div className="flex justify-between py-1">
             <span className="text-muted-foreground">الإجمالي:</span>
             <span className="font-bold">{sale.total.toLocaleString()}</span>
         </div>
         <div className="flex justify-between py-1">
             <span className="text-muted-foreground">المدفوع:</span>
             <span className="text-green-600 font-bold">{sale.paid.toLocaleString()}</span>
         </div>
         <div className="flex justify-between py-1 border-t mt-1">
             <span className="text-muted-foreground">المتبقي:</span>
             <span className={`font-bold ${sale.remaining > 0 ? "text-red-500" : ""}`}>{sale.remaining.toLocaleString()}</span>
         </div>
      </CardContent>
      <CardFooter className="pt-2">
         <Button variant="ghost" className="w-full border h-8 text-xs" onClick={onView}>تفاصيل الفاتورة</Button>
      </CardFooter>
    </Card>
  )
}
