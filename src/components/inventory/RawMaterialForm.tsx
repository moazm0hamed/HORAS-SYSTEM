"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import { RawMaterial } from "@/types";

const formSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب"),
  minStockKg: z.coerce.number().min(0).optional(),
  stockKg: z.coerce.number().min(0).optional(),
  avgCostPerKg: z.coerce.number().min(0).optional(),
});

interface RawMaterialFormProps {
  material?: RawMaterial;
  onSuccess: () => void;
  onCancel: () => void;
}

export function RawMaterialForm({ material, onSuccess, onCancel }: RawMaterialFormProps) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: material || { 
        name: "", 
        minStockKg: 100, // 100kg default alert
        stockKg: 0,
        avgCostPerKg: 0
    }
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const url = material ? `/api/raw-materials/${material.id}` : "/api/raw-materials";
    const method = material ? "PUT" : "POST";
    
    await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    
    queryClient.invalidateQueries({ queryKey: ["raw-materials"] });
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
       <div className="space-y-2">
          <label className="text-sm font-medium">اسم الخامة</label>
          <Input {...register("name")} placeholder="مثال: بولي إيثيلين عالي الكثافة" />
          {errors.name && <p className="text-xs text-red-500">{String(errors.name.message)}</p>}
       </div>
       <div className="grid grid-cols-2 gap-4">
         <div className="space-y-2">
            <label className="text-sm font-medium">الحد الأدنى (كجم)</label>
            <Input type="number" {...register("minStockKg")} />
         </div>
         <div className="space-y-2">
            <label className="text-sm font-medium">رصيد بالوزن (كجم)</label>
            <Input type="number" step="0.5" {...register("stockKg")} />
         </div>
       </div>
       <div className="space-y-2">
          <label className="text-sm font-medium">متوسط التكلفة (للكيلو)</label>
          <Input type="number" step="0.1" {...register("avgCostPerKg")} />
          <p className="text-[10px] text-muted-foreground">يتم حسابه تلقائياً من المشتريات (Weighted Average)</p>
       </div>

       <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" type="button" onClick={onCancel}>إلغاء</Button>
          <Button type="submit" disabled={isSubmitting}>
             {material ? "حفظ التعديلات" : "إضافة الخامة"}
          </Button>
       </div>
    </form>
  );
}
