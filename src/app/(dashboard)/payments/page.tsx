"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { PaymentCard } from "@/components/payments/PaymentCard";
import { PaymentForm } from "@/components/payments/PaymentForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DeleteConfirmationDialog } from "@/components/ui/DeleteConfirmationDialog";
import { Payment } from "@/types";

export default function PaymentsPage() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: payments, isLoading } = useQuery<Payment[]>({
    queryKey: ["payments"],
    queryFn: async () => {
      const res = await fetch("/api/payments");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    }
  });

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/payments/${deletingId}`, { method: "DELETE" });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["payments"] });
        queryClient.invalidateQueries({ queryKey: ["customers"] });
        queryClient.invalidateQueries({ queryKey: ["suppliers"] });
        setDeletingId(null);
      } else {
        const errorData = await res.json();
        setDeleteError(errorData.error || "فشل حذف الدفعة.");
      }
    } catch {
      setDeleteError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">المدفوعات والمقبوضات</h1>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
           <DialogTrigger asChild>
              <Button>
                 <Plus className="ml-2 h-4 w-4" />
                 إضافة دفعة
              </Button>
           </DialogTrigger>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>تسجيل دفعة مالية</DialogTitle>
               </DialogHeader>
               <PaymentForm 
                  onSuccess={() => setIsAddOpen(false)} 
                  onCancel={() => setIsAddOpen(false)} 
               />
           </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 p-4 bg-muted/20 rounded-lg border">
          <div className="text-center flex-1 border-l last:border-0">
             <p className="text-xs text-muted-foreground">الوارد (عملاء)</p>
             <p className="text-xl font-bold text-green-600">
                {payments?.filter((p: Payment) => p.type === "FROM_CUSTOMER")
                          .reduce((sum: number, p: Payment) => sum + p.amount, 0).toLocaleString()} ج.م
             </p>
          </div>
          <div className="text-center flex-1">
             <p className="text-xs text-muted-foreground">الصادر (موردين)</p>
             <p className="text-xl font-bold text-red-600">
                {payments?.filter((p: Payment) => p.type === "TO_SUPPLIER")
                          .reduce((sum: number, p: Payment) => sum + p.amount, 0).toLocaleString()} ج.م
             </p>
          </div>
      </div>

      {isLoading ? (
          <div className="text-center py-10">جاري التحميل...</div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {payments?.map((payment: Payment) => (
                  <PaymentCard 
                    key={payment.id} 
                    payment={payment} 
                    onDelete={() => setDeletingId(payment.id)}
                  />
              ))}
              {payments?.length === 0 && (
                  <div className="col-span-full text-center py-10 text-muted-foreground border border-dashed rounded-lg bg-muted/20">
                      لا توجد مدفوعات مسجلة
                  </div>
              )}
          </div>
      )}

      <DeleteConfirmationDialog 
        isOpen={!!deletingId} 
        onClose={() => { setDeletingId(null); setDeleteError(null); }} 
        onConfirm={handleDelete} 
        isLoading={isDeleting}
        description="سيتم حذف سجل الدفعة. تنبيه: لن يتم إلغاء توزيع المبلغ على الفواتير آلياً."
        error={deleteError}
      />
    </div>
  );
}
