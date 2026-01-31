"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import { Product } from "@/types";

const formSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب"),
  bagWeightKg: z.coerce.number().min(0.1, "الوزن مطلوب"),
  sellPricePerBag: z.coerce.number().min(0, "السعر مطلوب"),
  costPerBag: z.coerce.number().min(0).optional(),
  minStockBags: z.coerce.number().min(0).optional(),
  stockBags: z.coerce.number().int().min(0).optional(),
});

interface ProductFormProps {
  product?: Product;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ProductForm({ product, onSuccess, onCancel }: ProductFormProps) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: product || { 
        name: "", 
        bagWeightKg: 0, 
        sellPricePerBag: 0,
        minStockBags: 10,
        stockBags: 0,
        costPerBag: 0
    }
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const url = product ? `/api/products/${product.id}` : "/api/products";
    const method = product ? "PUT" : "POST";
    
    await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    
    queryClient.invalidateQueries({ queryKey: ["products"] });
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
       <div className="space-y-2">
          <label className="text-sm font-medium">اسم المنتج</label>
          <Input {...register("name")} placeholder="مثال: كيس قمامة كبير" />
          {errors.name && <p className="text-xs text-red-500">{String(errors.name.message)}</p>}
       </div>
       <div className="grid grid-cols-2 gap-4">
         <div className="space-y-2">
            <label className="text-sm font-medium">وزن الشيكارة (كجم)</label>
            <Input type="number" step="0.1" {...register("bagWeightKg")} />
            {errors.bagWeightKg && <p className="text-xs text-red-500">{String(errors.bagWeightKg.message)}</p>}
         </div>
         <div className="space-y-2">
            <label className="text-sm font-medium">سعر البيع</label>
            <Input type="number" step="0.5" {...register("sellPricePerBag")} />
         </div>
       </div>
       <div className="grid grid-cols-2 gap-4">
         <div className="space-y-2">
            <label className="text-sm font-medium">الحد الأدنى للمخزون</label>
            <Input type="number" {...register("minStockBags")} />
         </div>
         <div className="space-y-2">
            <label className="text-sm font-medium">رصيد البداية / الحالي</label>
            <Input type="number" {...register("stockBags")} />
             {/* Note: Editing stock directly is allowed here? */}
         </div>
       </div>
       {/* Cost Per Bag is usually calculated but allow overwrite? */}
       <div className="space-y-2">
          <label className="text-sm font-medium">التكلفة (متوسط)</label>
          <Input type="number" step="0.1" {...register("costPerBag")} />
          <p className="text-[10px] text-muted-foreground">عادة يتم حسابها تلقائياً من الإنتاج</p>
       </div>

       <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" type="button" onClick={onCancel}>إلغاء</Button>
          <Button type="submit" disabled={isSubmitting}>
             {product ? "حفظ التعديلات" : "إضافة المنتج"}
          </Button>
       </div>
    </form>
  );
}
