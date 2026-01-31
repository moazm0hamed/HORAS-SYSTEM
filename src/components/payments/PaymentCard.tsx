import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { Payment } from "@/types";

export function PaymentCard({ payment, onDelete }: { payment: Payment; onDelete: () => void }) {
  const isIncome = payment.type === "FROM_CUSTOMER";
  
  return (
    <Card className="hover:shadow-md transition-shadow relative group">
      <CardHeader className="pb-2">
         <div className="flex justify-between items-start">
            <CardTitle className="text-sm font-bold truncate">
                {isIncome ? payment.customer?.name : payment.supplier?.name}
            </CardTitle>
            <div className="flex gap-1">
              <Badge variant={isIncome ? "default" : "secondary"}>
                  {isIncome ? "قبض" : "صرف"}
              </Badge>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:bg-red-50 transition-colors" onClick={onDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
         </div>
         <p className="text-xs text-muted-foreground">{new Date(payment.date).toLocaleDateString("ar-EG")}</p>
      </CardHeader>
      <CardContent className="pb-2">
         <div className="flex justify-between items-center">
             <span className="text-muted-foreground text-sm">المبلغ</span>
             <span className={`font-bold text-lg ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
                {payment.amount.toLocaleString()} ج.م
             </span>
         </div>
         {payment.note && (
             <p className="text-xs text-muted-foreground mt-2 bg-muted/20 p-1 rounded">
                 {payment.note}
             </p>
         )}
      </CardContent>
    </Card>
  )
}
