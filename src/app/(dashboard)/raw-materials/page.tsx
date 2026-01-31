"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import { RawMaterialCard } from "@/components/inventory/RawMaterialCard";
import { RawMaterialForm } from "@/components/inventory/RawMaterialForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DeleteConfirmationDialog } from "@/components/ui/DeleteConfirmationDialog";
import { useQueryClient } from "@tanstack/react-query";

interface RawMaterial {
  id: string;
  name: string;
  stockKg: number;
  minStockKg: number;
  avgCostPerKg: number;
  statusActive: boolean;
}

export default function RawMaterialsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<RawMaterial | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: materials, isLoading } = useQuery({
    queryKey: ["raw-materials"],
    queryFn: async () => {
      const res = await fetch("/api/raw-materials");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    }
  });

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/raw-materials/${deletingId}`, { method: "DELETE" });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["raw-materials"] });
        setDeletingId(null);
      } else {
        const errorData = await res.json();
        setDeleteError(errorData.error || "فشل الحذف. قد تكون الخامة مرتبطة بعمليات إنتاج أو فواتير شراء.");
      }
    } catch {
      setDeleteError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredMaterials = (materials as RawMaterial[] | undefined)?.filter((m) => 
    m.name.includes(search)
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold">المواد الخام</h1>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
           <DialogTrigger asChild>
              <Button>
                 <Plus className="ml-2 h-4 w-4" />
                 إضافة مادة خام
              </Button>
           </DialogTrigger>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>إضافة خامة جديدة</DialogTitle>
               </DialogHeader>
               <RawMaterialForm 
                  onSuccess={() => setIsAddOpen(false)} 
                  onCancel={() => setIsAddOpen(false)} 
               />
           </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={!!editingMaterial} onOpenChange={(open) => !open && setEditingMaterial(null)}>
           <DialogContent>
               <DialogHeader>
                   <DialogTitle>تعديل بيانات الخامة</DialogTitle>
               </DialogHeader>
               {editingMaterial && (
                 <RawMaterialForm 
                    material={editingMaterial}
                    onSuccess={() => setEditingMaterial(null)} 
                    onCancel={() => setEditingMaterial(null)} 
                 />
               )}
           </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
         <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
         <Input 
            placeholder="بحث عن خامة..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 max-w-sm"
            dir="rtl"
         />
      </div>

      {isLoading ? (
          <div className="text-center py-10 text-muted-foreground">جاري التحميل...</div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredMaterials.map((material) => (
                  <RawMaterialCard 
                     key={material.id} 
                     material={material} 
                     onEdit={() => setEditingMaterial(material)}
                     onDelete={() => setDeletingId(material.id)}
                  />
              ))}
              {filteredMaterials.length === 0 && (
                  <div className="col-span-full text-center py-10 text-muted-foreground border border-dashed rounded-lg bg-muted/20">
                      لا يوجد خامات مطابقة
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
