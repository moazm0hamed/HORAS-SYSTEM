"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, RotateCcw } from "lucide-react";
import { CustomerReturnCard } from "@/components/returns/WorkerReturnCard";
import { CustomerReturnForm } from "@/components/returns/WorkerReturnForm";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DeleteConfirmationDialog } from "@/components/ui/DeleteConfirmationDialog";
import { CustomerReturn } from "@/types";

export default function ReturnsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: returns, isLoading } = useQuery<CustomerReturn[]>({
    queryKey: ["returns"],
    queryFn: async () => {
      const res = await fetch("/api/returns");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    }
  });

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/returns/${deletingId}`, { method: "DELETE" });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["returns"] });
        queryClient.invalidateQueries({ queryKey: ["products"] });
        setDeletingId(null);
      } else {
        const errorData = await res.json();
        setDeleteError(errorData.error || "فشل حذف السجل.");
      }
    } catch {
      setDeleteError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredReturns = returns?.filter(r => 
    r.customer.name.includes(search) || 
    r.product.name.includes(search)
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold flex items-center gap-2">
            <RotateCcw className="h-6 w-6 text-orange-600" />
            مرتجعات العملاء
        </h1>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
           <DialogTrigger asChild>
              <Button className="bg-orange-600 hover:bg-orange-700">
                 <Plus className="ml-2 h-4 w-4" />
                 إضافة مرتجع عميل
              </Button>
           </DialogTrigger>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>تسجيل مرتجع عملاء (بالشكارة)</DialogTitle>
               </DialogHeader>
               <CustomerReturnForm 
                  onSuccess={() => setIsAddOpen(false)} 
                  onCancel={() => setIsAddOpen(false)} 
               />

           </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
         <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
         <Input 
            placeholder="بحث باسم العميل أو المنتج..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 max-w-sm"
         />
      </div>

      {isLoading ? (
          <div className="text-center py-10">جاري التحميل...</div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredReturns.map((record) => (
                  <CustomerReturnCard 
                    key={record.id} 
                    record={record} 
                    onDelete={() => setDeletingId(record.id)}
                  />

              ))}
              {filteredReturns.length === 0 && (
                  <div className="col-span-full text-center py-10 text-muted-foreground border border-dashed rounded-lg bg-orange-50/20">
                      لا يوجد مرتجعات مسجلة
                  </div>
              )}
          </div>
      )}

      <DeleteConfirmationDialog 
        isOpen={!!deletingId} 
        onClose={() => { setDeletingId(null); setDeleteError(null); }} 
        onConfirm={handleDelete} 
        isLoading={isDeleting}
        description="سيتم حذف سجل المرتجع وخصم الكمية من المخزن مجدداً."
        error={deleteError}
      />
    </div>
  );
}

