"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ExpenseCard } from "@/components/expenses/ExpenseCard";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DeleteConfirmationDialog } from "@/components/ui/DeleteConfirmationDialog";
import { Expense } from "@/types";

export default function ExpensesPage() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: expenses, isLoading } = useQuery<Expense[]>({
    queryKey: ["expenses"],
    queryFn: async () => {
      const res = await fetch("/api/expenses");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    }
  });

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/expenses/${deletingId}`, { method: "DELETE" });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["expenses"] });
        setDeletingId(null);
      } else {
        const errorData = await res.json();
        setDeleteError(errorData.error || "فشل حذف المصروف.");
      }
    } catch {
      setDeleteError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setIsDeleting(false);
    }
  };

  const totalMonthly = expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">مصروفات المصنع</h1>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
           <DialogTrigger asChild>
              <Button variant="destructive">
                 <Plus className="ml-2 h-4 w-4" />
                 إضافة مصروف
              </Button>
           </DialogTrigger>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>تسجيل مصروف جديد</DialogTitle>
               </DialogHeader>
               <ExpenseForm 
                  onSuccess={() => setIsAddOpen(false)} 
                  onCancel={() => setIsAddOpen(false)} 
               />
           </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={!!editingExpense} onOpenChange={(open) => !open && setEditingExpense(null)}>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>تعديل المصروف</DialogTitle>
               </DialogHeader>
               {editingExpense && (
                 <ExpenseForm 
                    expense={editingExpense}
                    onSuccess={() => setEditingExpense(null)} 
                    onCancel={() => setEditingExpense(null)} 
                 />
               )}
           </DialogContent>
        </Dialog>
      </div>

      <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg flex justify-between items-center">
          <div>
              <p className="text-xs text-orange-700">إجمالي المصروفات (هذا الشهر)</p>
              <p className="text-2xl font-bold text-orange-900">{totalMonthly.toLocaleString()} ج.م</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
              💰
          </div>
      </div>

      {isLoading ? (
          <div className="text-center py-10">جاري التحميل...</div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {expenses?.map((expense) => (
                  <ExpenseCard 
                    key={expense.id} 
                    expense={expense} 
                    onEdit={() => setEditingExpense(expense)}
                    onDelete={() => setDeletingId(expense.id)}
                  />
              ))}
              {expenses?.length === 0 && (
                  <div className="col-span-full text-center py-10 text-muted-foreground border border-dashed rounded-lg bg-muted/20">
                      لا يوجد مصروفات مسجلة
                  </div>
              )}
          </div>
      )}

      <DeleteConfirmationDialog 
        isOpen={!!deletingId} 
        onClose={() => { setDeletingId(null); setDeleteError(null); }} 
        onConfirm={handleDelete} 
        isLoading={isDeleting}
        error={deleteError}
      />
    </div>
  );
}
