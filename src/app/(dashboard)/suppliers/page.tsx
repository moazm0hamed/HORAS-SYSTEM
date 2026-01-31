"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Printer } from "lucide-react";
import { SupplierCard } from "@/components/suppliers/SupplierCard";
import { SupplierForm } from "@/components/suppliers/SupplierForm";
import { SupplierDetailsSheet } from "@/components/suppliers/SupplierDetailsSheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { containerVariants, itemVariants } from "@/components/ui/animated-container";
import { DeleteConfirmationDialog } from "@/components/ui/DeleteConfirmationDialog";
import { useQueryClient } from "@tanstack/react-query";

interface Supplier {
  id: string;
  name: string;
  phone?: string;
  address?: string;
  notes?: string;
  statusActive: boolean;
  totalPurchases: number;
  totalPaid: number;
  totalRemaining: number;
}

export default function SuppliersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [viewingSupplierId, setViewingSupplierId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: suppliers, isLoading } = useQuery<Supplier[]>({
    queryKey: ["suppliers"],
    queryFn: async () => {
      const res = await fetch("/api/suppliers");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    }
  });

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/suppliers/${deletingId}`, { method: "DELETE" });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["suppliers"] });
        setDeletingId(null);
      } else {
        const errorData = await res.json();
        setDeleteError(errorData.error || "فشل الحذف. قد يكون المورد مرتبطاً بفواتير شراء.");
      }
    } catch (err) {
      setDeleteError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredSuppliers = suppliers?.filter((s) => 
    s.name.includes(search) || 
    s.phone?.includes(search)
  ) || [];

  return (
    <div className="space-y-6 print:p-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <h1 className="text-2xl font-bold">الموردين</h1>
        <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint}>
                <Printer className="ml-2 h-4 w-4" />
                طباعة / PDF
            </Button>
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="ml-2 h-4 w-4" />
                    إضافة مورد
                </Button>
            </DialogTrigger>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>إضافة مورد جديد</DialogTitle>
               </DialogHeader>
               <SupplierForm 
                  onSuccess={() => setIsAddOpen(false)} 
                  onCancel={() => setIsAddOpen(false)} 
               />
           </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={!!editingSupplier} onOpenChange={(open: boolean) => !open && setEditingSupplier(null)}>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>تعديل بيانات المورد</DialogTitle>
               </DialogHeader>
               {editingSupplier && (
                 <SupplierForm 
                    supplier={editingSupplier}
                    onSuccess={() => setEditingSupplier(null)} 
                    onCancel={() => setEditingSupplier(null)} 
                 />
               )}
           </DialogContent>
        </Dialog>
      </div>
    </div>
      <div className="relative print:hidden">
         <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
         <Input 
            placeholder="بحث بالاسم أو الهاتف..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 max-w-sm"
            dir="rtl"
         />
      </div>

      <div className="hidden print:block text-center mb-6 border-b pb-4">
          <h1 className="text-2xl font-bold text-primary">قائمة الموردين - HORAS FACTORY</h1>
          <p className="text-sm text-muted-foreground">{new Date().toLocaleDateString("ar-EG")} | عدد الموردين: {filteredSuppliers.length}</p>
      </div>

      {isLoading ? (
          <div className="text-center py-10 text-muted-foreground">جاري التحميل...</div>
      ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          >
              {filteredSuppliers.map((supplier) => (
                  <motion.div key={supplier.id} variants={itemVariants}>
                    <SupplierCard 
                       supplier={supplier} 
                       onView={() => setViewingSupplierId(supplier.id)}
                       onEdit={() => setEditingSupplier(supplier)}
                       onDelete={() => setDeletingId(supplier.id)}
                    />
                  </motion.div>
              ))}
              {filteredSuppliers.length === 0 && (
                  <div className="col-span-full text-center py-10 text-muted-foreground border border-dashed rounded-lg bg-muted/20">
                      لا يوجد موردين مطابقين للبحث
                  </div>
              )}
          </motion.div>
      )}

      {/* Details Sheet */}
      <SupplierDetailsSheet 
         supplierId={viewingSupplierId} 
         isOpen={!!viewingSupplierId} 
         onClose={() => setViewingSupplierId(null)} 
      />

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
