"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { SaleCard } from "@/components/sales/SaleCard";
import Link from "next/link";
import { useState } from "react";
import { DeleteConfirmationDialog } from "@/components/ui/DeleteConfirmationDialog";

import { Sale } from "@/types";

import { SaleDetailsModal } from "@/components/sales/SaleDetailsModal";

export default function SalesPage() {
  const queryClient = useQueryClient();
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: sales, isLoading } = useQuery({
    queryKey: ["sales"],
    queryFn: async () => {
      const res = await fetch("/api/sales");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    }
  });

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/sales/${deletingId}`, { method: "DELETE" });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["sales"] });
        queryClient.invalidateQueries({ queryKey: ["products"] });
        setDeletingId(null);
      } else {
        const errorData = await res.json();
        setDeleteError(errorData.error || "فشل حذف الفاتورة.");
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
        <h1 className="text-2xl font-bold">المبيعات (الفواتير)</h1>
        <Button asChild>
           <Link href="/sales/create">
             <Plus className="ml-2 h-4 w-4" />
             فاتورة جديدة
           </Link>
        </Button>
      </div>

      {isLoading ? (
          <div className="text-center py-10">جاري التحميل...</div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {sales?.map((sale: Sale) => (
                  <SaleCard 
                    key={sale.id} 
                    sale={sale} 
                    onView={() => setSelectedSale(sale)} 
                    onDelete={() => setDeletingId(sale.id)}
                  />
              ))}
              {sales?.length === 0 && (
                  <div className="col-span-full text-center py-10 text-muted-foreground border border-dashed rounded-lg bg-muted/20">
                      لا توجد فواتير مبيعات
                  </div>
              )}
          </div>
      )}

      <SaleDetailsModal 
        sale={selectedSale} 
        isOpen={!!selectedSale} 
        onClose={() => setSelectedSale(null)} 
      />

      <DeleteConfirmationDialog 
        isOpen={!!deletingId} 
        onClose={() => { setDeletingId(null); setDeleteError(null); }} 
        onConfirm={handleDelete} 
        isLoading={isDeleting}
        description="سيتم حذف الفاتورة وإعادة كميات المنتجات إلى المخزن."
        error={deleteError}
      />
    </div>
  );
}
