"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ProductionCard } from "@/components/production/ProductionCard";
import { ProductionForm } from "@/components/production/ProductionForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useQueryClient } from "@tanstack/react-query";
import { DeleteConfirmationDialog } from "@/components/ui/DeleteConfirmationDialog";
import { ProductionBatch } from "@/types";

export default function ProductionPage() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: batches, isLoading } = useQuery({
    queryKey: ["production"],
    queryFn: async () => {
      const res = await fetch("/api/production");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    }
  });

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/production/${deletingId}`, { method: "DELETE" });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["production"] });
        queryClient.invalidateQueries({ queryKey: ["products"] });
        queryClient.invalidateQueries({ queryKey: ["raw-materials"] });
        setDeletingId(null);
      } else {
        const errorData = await res.json();
        setDeleteError(errorData.error || "فشل حذف وردية الإنتاج.");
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
        <h1 className="text-2xl font-bold">الإنتاج اليومي</h1>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
           <DialogTrigger asChild>
              <Button>
                 <Plus className="ml-2 h-4 w-4" />
                 تسجيل وردية
              </Button>
           </DialogTrigger>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>تسجيل إنتاج جديد</DialogTitle>
               </DialogHeader>
               <ProductionForm 
                  onSuccess={() => setIsAddOpen(false)} 
                  onCancel={() => setIsAddOpen(false)} 
               />
           </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 p-4 bg-muted/20 rounded-lg border">
          <div className="text-center flex-1 border-l last:border-0">
             <p className="text-xs text-muted-foreground">إنتاج الفترة</p>
             <p className="text-xl font-bold">
                {batches?.reduce((sum: number, b: ProductionBatch) => sum + b.producedBags, 0).toLocaleString()} شيكارة
             </p>
          </div>
          <div className="text-center flex-1">
             <p className="text-xs text-muted-foreground">خام مستهلك</p>
             <p className="text-xl font-bold">
                {batches?.reduce((sum: number, b: ProductionBatch) => sum + b.consumedKg, 0).toFixed(1)} كجم
             </p>
          </div>
      </div>

      {isLoading ? (
          <div className="text-center py-10">جاري التحميل...</div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {batches?.map((batch: ProductionBatch) => (
                  <ProductionCard 
                    key={batch.id} 
                    batch={batch} 
                    onDelete={() => setDeletingId(batch.id)}
                  />
              ))}
              {batches?.length === 0 && (
                  <div className="col-span-full text-center py-10 text-muted-foreground border border-dashed rounded-lg bg-muted/20">
                      لا توجد سجلات إنتاج
                  </div>
              )}
          </div>
      )}

      <DeleteConfirmationDialog 
        isOpen={!!deletingId} 
        onClose={() => { setDeletingId(null); setDeleteError(null); }} 
        onConfirm={handleDelete} 
        isLoading={isDeleting}
        description="سيتم حذف سجل الإنتاج وإعادة المخزون إلى الحالة السابقة."
        error={deleteError}
      />
    </div>
  );
}
