"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { Product, RawMaterial } from "@/types";

const formSchema = z.object({
  shift: z.enum(["DAY", "NIGHT"]),
  operatorName: z.string().min(1, "اسم الصنايعي مطلوب"),
  assistantName: z.string().min(1, "اسم المساعد مطلوب"),
  productId: z.string().min(1, "المنتج مطلوب"),
  rawMaterialId: z.string().min(1, "الخامة مطلوبة"),
  producedBags: z.coerce.number().int().min(1, "الكمية مطلوبة"),
  wasteKg: z.coerce.number().min(0, "الهالك لا يمكن أن يكون سالباً"),
  date: z.string().optional(),
});

export function ProductionForm({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {
  const queryClient = useQueryClient();
  
  const { data: products } = useQuery({ queryKey: ["products"], queryFn: () => fetch("/api/products").then(r => r.json()) });
  const { data: rawMaterials } = useQuery({ queryKey: ["raw-materials"], queryFn: () => fetch("/api/raw-materials").then(r => r.json()) });

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      shift: "DAY" as const,
      operatorName: "",
      assistantName: "",
      productId: "",
      rawMaterialId: "",
      producedBags: 0,
      wasteKg: 0,
      date: new Date().toISOString().split('T')[0],
    }
  });

  const selectedProductId = watch("productId");
  const producedBags = watch("producedBags");
  const wasteKg = watch("wasteKg") || 0;
  
  const selectedProduct = products?.find((p: Product) => p.id === selectedProductId);
  const estimatedBagWeight = selectedProduct?.bagWeightKg || 0;
  const netProducedWeight = estimatedBagWeight * (producedBags as number);
  const totalInputWeight = netProducedWeight + Number(wasteKg);
  const wastePercentage = totalInputWeight > 0 ? ((Number(wasteKg) / totalInputWeight) * 100).toFixed(2) : "0.00";

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const res = await fetch("/api/production", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    
    if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["production"] });
        queryClient.invalidateQueries({ queryKey: ["products"] });
        queryClient.invalidateQueries({ queryKey: ["raw-materials"] });
        onSuccess();
    } else {
        const json = await res.json();
        alert(`فشل الحفظ: ${json.error}`);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
       <div className="grid grid-cols-2 gap-4">
           <div className="space-y-2">
              <label className="text-sm font-medium">الوردية</label>
              <select {...register("shift")} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option value="DAY">نهار</option>
                  <option value="NIGHT">ليل</option>
              </select>
           </div>
           <div className="space-y-2">
              <label className="text-sm font-medium">التاريخ</label>
              <Input type="date" {...register("date")} />
           </div>
       </div>

       <div className="grid grid-cols-2 gap-4">
           <div className="space-y-2">
              <label className="text-sm font-medium">اسم الصنايعي</label>
              <Input {...register("operatorName")} />
              {errors.operatorName && <p className="text-xs text-red-500">{String(errors.operatorName.message)}</p>}
           </div>
           <div className="space-y-2">
              <label className="text-sm font-medium">اسم المساعد</label>
              <Input {...register("assistantName")} />
              {errors.assistantName && <p className="text-xs text-red-500">{String(errors.assistantName.message)}</p>}
           </div>
       </div>

       <div className="space-y-2">
          <label className="text-sm font-medium">المنتج التام</label>
          <select {...register("productId", { required: true })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="">اختر منتج...</option>
              {products?.map((p: Product) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.bagWeightKg} كجم/شيكارة)</option>
              ))}
          </select>
          {errors.productId && <p className="text-xs text-red-500">{String(errors.productId.message)}</p>}
       </div>

       <div className="space-y-2">
          <label className="text-sm font-medium">الخام المستخدم</label>
          <select {...register("rawMaterialId", { required: true })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="">اختر خامة...</option>
              {rawMaterials?.map((m: RawMaterial) => (
                  <option key={m.id} value={m.id}>{m.name} (متاح: {m.stockKg} كجم)</option>
              ))}
          </select>
          {errors.rawMaterialId && <p className="text-xs text-red-500">{String(errors.rawMaterialId.message)}</p>}
       </div>

       <div className="grid grid-cols-2 gap-4">
           <div className="space-y-2">
              <label className="text-sm font-medium">عدد الشكاير المنتجة</label>
              <Input type="number" {...register("producedBags")} />
              {errors.producedBags && <p className="text-xs text-red-500">{String(errors.producedBags.message)}</p>}
           </div>
           <div className="space-y-2">
              <label className="text-sm font-medium">كمية الهالك (كجم)</label>
              <Input type="number" step="0.1" {...register("wasteKg")} />
              {errors.wasteKg && <p className="text-xs text-red-500">{String(errors.wasteKg.message)}</p>}
           </div>
       </div>

       {(netProducedWeight > 0 || Number(wasteKg) > 0) && (
           <div className="p-3 bg-muted/30 rounded border grid grid-cols-2 gap-2 text-center">
               <div>
                  <p className="text-[10px] text-muted-foreground uppercase">استهلاك الخام</p>
                  <p className="font-bold text-md">{totalInputWeight.toFixed(2)} كجم</p>
               </div>
               <div>
                  <p className="text-[10px] text-muted-foreground uppercase">نسبة الهالك</p>
                  <p className={`font-bold text-md ${Number(wastePercentage) > 5 ? "text-red-500" : "text-green-600"}`}>
                    {wastePercentage}%
                  </p>
               </div>
           </div>
       )}

       <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" type="button" onClick={onCancel}>إلغاء</Button>
          <Button type="submit" disabled={isSubmitting}>تسجيل الإنتاج</Button>
       </div>
    </form>
  );
}
