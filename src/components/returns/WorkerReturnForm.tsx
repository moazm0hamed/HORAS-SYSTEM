"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { Product, Customer } from "@/types";


const formSchema = z.object({
  customerId: z.string().min(1, "العميل مطلوب"),
  productId: z.string().min(1, "المنتج مطلوب"),
  qtyBags: z.coerce.number().int().min(1, "الكمية مطلوبة"),
  reason: z.string().optional(),
  date: z.string().optional(),
});

export function CustomerReturnForm({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {

  const queryClient = useQueryClient();
  
  const { data: products } = useQuery({ queryKey: ["products"], queryFn: () => fetch("/api/products").then(r => r.json()) });
  const { data: customers } = useQuery({ queryKey: ["customers"], queryFn: () => fetch("/api/customers").then(r => r.json()) });

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerId: "",
      productId: "",
      qtyBags: 0,
      reason: "",
      date: new Date().toISOString().split('T')[0],
    }
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const res = await fetch("/api/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    
    if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["returns"] });
        queryClient.invalidateQueries({ queryKey: ["products"] });
        onSuccess();
    } else {
        const json = await res.json();
        alert(`فشل الحفظ: ${json.error}`);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
       <div className="space-y-2">
          <label className="text-sm font-medium">العميل</label>
          <select {...register("customerId", { required: true })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="">اختر عميل...</option>
              {customers?.map((c: Customer) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
              ))}

          </select>
          {errors.customerId && <p className="text-xs text-red-500">{String(errors.customerId.message)}</p>}
       </div>

       <div className="space-y-2">
          <label className="text-sm font-medium">المنتج المُرتجع</label>
          <select {...register("productId", { required: true })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="">اختر منتج...</option>
              {products?.map((p: Product) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
              ))}
          </select>
          {errors.productId && <p className="text-xs text-red-500">{String(errors.productId.message)}</p>}
       </div>

       <div className="grid grid-cols-2 gap-4">
           <div className="space-y-2">
              <label className="text-sm font-medium">عدد الشكاير</label>
              <Input type="number" {...register("qtyBags")} />
              {errors.qtyBags && <p className="text-xs text-red-500">{String(errors.qtyBags.message)}</p>}
           </div>
           <div className="space-y-2">
              <label className="text-sm font-medium">التاريخ</label>
              <Input type="date" {...register("date")} />
           </div>
       </div>

       <div className="space-y-2">
          <label className="text-sm font-medium">السبب / ملاحظات</label>
          <Input {...register("reason")} placeholder="مثلاً: بضاعة تالفة / مرتجع عميل" />
       </div>

       <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" type="button" onClick={onCancel}>إلغاء</Button>
          <Button type="submit" disabled={isSubmitting}>تسجيل المرتجع</Button>
       </div>
    </form>
  );
}

