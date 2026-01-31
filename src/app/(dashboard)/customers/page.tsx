"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Printer } from "lucide-react";
import { CustomerCard } from "@/components/customers/CustomerCard";
import { CustomerForm } from "@/components/customers/CustomerForm";
import { CustomerDetailsSheet } from "@/components/customers/CustomerDetailsSheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { containerVariants, itemVariants } from "@/components/ui/animated-container";
import { DeleteConfirmationDialog } from "@/components/ui/DeleteConfirmationDialog";
import { useQueryClient } from "@tanstack/react-query";

interface Customer {
  id: string;
  name: string;
  phone?: string;
  address?: string;
  notes?: string;
  statusActive: boolean;
  totalSales: number;
  totalPaid: number;
  totalRemaining: number;
}

export default function CustomersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCustomerId, setViewingCustomerId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: customers, isLoading } = useQuery<Customer[]>({
    queryKey: ["customers"],
    queryFn: async () => {
      const res = await fetch("/api/customers");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    }
  });

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/customers/${deletingId}`, { method: "DELETE" });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["customers"] });
        setDeletingId(null);
      } else {
        const errorData = await res.json();
        setDeleteError(errorData.error || "فشل الحذف. قد يكون العميل مرتباً ببيانات أخرى.");
      }
    } catch {
      setDeleteError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredCustomers = customers?.filter((c) => 
    c.name.includes(search) || 
    c.phone?.includes(search)
  ) || [];

  return (
    <div className="space-y-6 print:p-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <h1 className="text-2xl font-bold">العملاء</h1>
        
        <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint}>
                <Printer className="ml-2 h-4 w-4" />
                طباعة / PDF
            </Button>
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="ml-2 h-4 w-4" />
                    إضافة عميل
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>إضافة عميل جديد</DialogTitle>
                </DialogHeader>
                <CustomerForm 
                    onSuccess={() => setIsAddOpen(false)} 
                    onCancel={() => setIsAddOpen(false)} 
                />
            </DialogContent>
            </Dialog>
        </div>

        {/* Edit Dialog */}
        <Dialog open={!!editingCustomer} onOpenChange={(open: boolean) => !open && setEditingCustomer(null)}>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>تعديل بيانات العميل</DialogTitle>
               </DialogHeader>
               {editingCustomer && (
                 <CustomerForm 
                    customer={editingCustomer}
                    onSuccess={() => setEditingCustomer(null)} 
                    onCancel={() => setEditingCustomer(null)} 
                 />
               )}
           </DialogContent>
        </Dialog>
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
          <h1 className="text-2xl font-bold text-primary">قائمة العملاء - HORAS FACTORY</h1>
          <p className="text-sm text-muted-foreground">{new Date().toLocaleDateString("ar-EG")} | عدد العملاء: {filteredCustomers.length}</p>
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
              {filteredCustomers.map((customer) => (
                  <motion.div key={customer.id} variants={itemVariants}>
                    <CustomerCard 
                       customer={customer} 
                       onView={() => setViewingCustomerId(customer.id)}
                       onEdit={() => setEditingCustomer(customer)}
                       onDelete={() => setDeletingId(customer.id)}
                    />
                  </motion.div>
              ))}
              {filteredCustomers.length === 0 && (
                  <div className="col-span-full text-center py-10 text-muted-foreground border border-dashed rounded-lg bg-muted/20">
                      لا يوجد عملاء مطابقين للبحث
                  </div>
              )}
          </motion.div>
      )}

      {/* Details Sheet */}
      <CustomerDetailsSheet 
         customerId={viewingCustomerId} 
         isOpen={!!viewingCustomerId} 
         onClose={() => setViewingCustomerId(null)} 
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
