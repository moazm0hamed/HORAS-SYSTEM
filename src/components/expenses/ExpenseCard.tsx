import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Expense } from "@/types";

export function ExpenseCard({ expense, onEdit, onDelete }: { expense: Expense; onEdit: () => void; onDelete: () => void }) {
  return (
    <Card className="hover:shadow-md transition-shadow relative group">
      <CardHeader className="pb-2">
         <div className="flex justify-between items-start">
            <CardTitle className="text-sm font-bold truncate">{expense.category}</CardTitle>
            <div className="flex gap-1">
              <Badge variant="outline">مصروفات</Badge>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:bg-accent transition-colors" onClick={onEdit}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:bg-red-50 transition-colors" onClick={onDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
         </div>
         <p className="text-xs text-muted-foreground">{new Date(expense.date).toLocaleDateString("ar-EG")}</p>
      </CardHeader>
      <CardContent className="pb-2">
         <div className="flex justify-between items-center bg-orange-50 p-2 rounded">
             <span className="text-muted-foreground text-sm">المبلغ</span>
             <span className="font-bold text-lg text-orange-700">
                {expense.amount.toLocaleString()} ج.م
             </span>
         </div>
         {expense.description && (
             <p className="text-xs text-muted-foreground mt-2 px-1">
                 {expense.description}
             </p>
         )}
      </CardContent>
    </Card>
  )
}
