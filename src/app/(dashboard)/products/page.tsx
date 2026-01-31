"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import { ProductCard } from "@/components/inventory/ProductCard";
import { ProductForm } from "@/components/inventory/ProductForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { containerVariants, itemVariants } from "@/components/ui/animated-container";
import { DeleteConfirmationDialog } from "@/components/ui/DeleteConfirmationDialog";
import { useQueryClient } from "@tanstack/react-query";

interface Product {
  id: string;
  name: string;
  bagWeightKg: number;
  sellPricePerBag: number;
  costPerBag: number;
  stockBags: number;
  minStockBags: number;
  statusActive: boolean;
}

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await fetch("/api/products");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    }
  });

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/products/${deletingId}`, { method: "DELETE" });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["products"] });
        setDeletingId(null);
      } else {
        const errorData = await res.json();
        setDeleteError(errorData.error || "فشل الحذف. قد يكون المنتج مرتبطاً بفواتير أو عمليات إنتاج.");
      }
    } catch {
      setDeleteError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredProducts = products?.filter((p) => 
    p.name.includes(search)
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold">المنتجات (المخزون التام)</h1>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
           <DialogTrigger asChild>
              <Button>
                 <Plus className="ml-2 h-4 w-4" />
                 إضافة منتج
              </Button>
           </DialogTrigger>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>إضافة منتج جديد</DialogTitle>
               </DialogHeader>
               <ProductForm 
                  onSuccess={() => setIsAddOpen(false)} 
                  onCancel={() => setIsAddOpen(false)} 
               />
           </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={!!editingProduct} onOpenChange={(open: boolean) => !open && setEditingProduct(null)}>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>تعديل بيانات المنتج</DialogTitle>
               </DialogHeader>
               {editingProduct && (
                 <ProductForm 
                    product={editingProduct}
                    onSuccess={() => setEditingProduct(null)} 
                    onCancel={() => setEditingProduct(null)} 
                 />
               )}
           </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
         <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
         <Input 
            placeholder="بحث عن منتج..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 max-w-sm"
            dir="rtl"
         />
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
              {filteredProducts.map((product) => (
                  <motion.div key={product.id} variants={itemVariants}>
                    <ProductCard 
                       product={product} 
                       onEdit={() => setEditingProduct(product)}
                       onDelete={() => setDeletingId(product.id)}
                    />
                  </motion.div>
              ))}
              {filteredProducts.length === 0 && (
                  <div className="col-span-full text-center py-10 text-muted-foreground border border-dashed rounded-lg bg-muted/20">
                      لا يوجد منتجات
                  </div>
              )}
          </motion.div>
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
