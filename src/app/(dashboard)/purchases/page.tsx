"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { PurchaseCard } from "@/components/purchases/PurchaseCard";
import Link from "next/link";
import { PurchaseDetailsModal } from "@/components/purchases/PurchaseDetailsModal";
import { Purchase } from "@/types";
import { useState } from "react";
import { DeleteConfirmationDialog } from "@/components/ui/DeleteConfirmationDialog";

export default function PurchasesPage() {
  const queryClient = useQueryClient();
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: purchases, isLoading } = useQuery<Purchase[]>({
    queryKey: ["purchases"],
    queryFn: async () => {
      const res = await fetch("/api/purchases");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    }
  });

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/purchases/${deletingId}`, { method: "DELETE" });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["purchases"] });
        queryClient.invalidateQueries({ queryKey: ["raw-materials"] });
        setDeletingId(null);
      } else {
        const errorData = await res.json();
        setDeleteError(errorData.error || "فشل حذف فاتورة الشراء.");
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
        <h1 className="text-2xl font-bold">المشتريات (الوارد)</h1>
        <Button asChild>
           <Link href="/purchases/create">
             <Plus className="ml-2 h-4 w-4" />
             فاتورة شراء
           </Link>
        </Button>
      </div>

      {isLoading ? (
          <div className="text-center py-10">جاري التحميل...</div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {purchases?.map((purchase: Purchase) => (
                  <PurchaseCard 
                    key={purchase.id} 
                    purchase={purchase} 
                    onView={() => setSelectedPurchase(purchase)} 
                    onDelete={() => setDeletingId(purchase.id)}
                  />
              ))}
              {purchases?.length === 0 && (
                  <div className="col-span-full text-center py-10 text-muted-foreground border border-dashed rounded-lg bg-muted/20">
                      لا توجد فواتير شراء
                  </div>
              )}
          </div>
      )}

      <PurchaseDetailsModal 
        purchase={selectedPurchase} 
        isOpen={!!selectedPurchase} 
        onClose={() => setSelectedPurchase(null)} 
      />

      <DeleteConfirmationDialog 
        isOpen={!!deletingId} 
        onClose={() => { setDeletingId(null); setDeleteError(null); }} 
        onConfirm={handleDelete} 
        isLoading={isDeleting}
        description="سيتم حذف الفاتورة وخصم كميات الخامات من المخزن."
        error={deleteError}
      />
    </div>
  );
}
