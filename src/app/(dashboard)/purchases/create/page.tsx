"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Plus } from "lucide-react";

export default function CreatePurchasePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const { data: suppliers } = useQuery({ queryKey: ["suppliers"], queryFn: () => fetch("/api/suppliers").then(r => r.json()) });
  const { data: rawMaterials } = useQuery({ queryKey: ["raw-materials"], queryFn: () => fetch("/api/raw-materials").then(r => r.json()) });

  const { register, control, handleSubmit, watch } = useForm({
    defaultValues: {
      supplierId: "",
      date: new Date().toISOString().split('T')[0],
      items: [{ rawMaterialId: "", qtyKg: 1, pricePerKg: 0, discount: 0 }],
      paid: 0,
      discountTotal: 0
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items"
  });

  const items = watch("items");
  const discountTotal = watch("discountTotal");
  const paid = watch("paid");

  const itemsTotal = items.reduce((sum, item) => {
    return sum + (item.qtyKg * item.pricePerKg) - (item.discount || 0);
  }, 0);
  const finalTotal = itemsTotal - Number(discountTotal);
  const remaining = finalTotal - Number(paid);

  interface FormValues {
    supplierId: string;
    date: string;
    items: { rawMaterialId: string; qtyKg: number; pricePerKg: number; discount: number }[];
    paid: number;
    discountTotal: number;
  }

  const onSubmit = async (data: FormValues) => {
     const res = await fetch("/api/purchases", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
            ...data,
            items: data.items.map((i) => ({
                ...i,
                qtyKg: Number(i.qtyKg),
                pricePerKg: Number(i.pricePerKg),
                discount: Number(i.discount)
            })),
            paid: Number(data.paid),
            discountTotal: Number(data.discountTotal)
         })
     });
     if (res.ok) {
         queryClient.invalidateQueries({ queryKey: ["purchases"] });
         queryClient.invalidateQueries({ queryKey: ["raw-materials"] });
         queryClient.invalidateQueries({ queryKey: ["suppliers"] });
         router.push("/purchases");
     } else {
         alert("فشل حفظ الفاتورة");
     }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
       <h1 className="text-2xl font-bold">فاتورة شراء جديدة (مواد خام)</h1>
       <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Card>
             <CardHeader><CardTitle>بيانات الفاتورة</CardTitle></CardHeader>
             <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                     <label className="text-sm font-medium">المورد</label>
                     <select {...register("supplierId", { required: true })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                         <option value="">اختر مورد...</option>
                         {suppliers?.map((s: { id: string; name: string }) => (
                             <option key={s.id} value={s.id}>{s.name}</option>
                         ))}
                     </select>
                 </div>
                 <div className="space-y-2">
                     <label className="text-sm font-medium">التاريخ</label>
                     <Input type="date" {...register("date")} />
                 </div>
             </CardContent>
          </Card>

          <Card>
              <CardHeader className="flex flex-row justify-between items-center bg-muted/50">
                  <CardTitle className="text-lg">الخامات</CardTitle>
                  <Button type="button" onClick={() => append({ rawMaterialId: "", qtyKg: 1, pricePerKg: 0, discount: 0 })} size="sm">
                      <Plus className="ml-2 h-4 w-4" /> إضافة خامة
                  </Button>
              </CardHeader>
              <CardContent className="space-y-4 p-4">
                  {fields.map((field, index) => (
                      <div key={field.id} className="grid grid-cols-12 gap-2 items-end border-b pb-4 last:border-0">
                          <div className="col-span-4">
                              <label className="text-xs text-muted-foreground mb-1 block">الخامة</label>
                              <select 
                                {...register(`items.${index}.rawMaterialId`, { required: true })} 
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                              >
                                  <option value="">اختر خامة...</option>
                                  {rawMaterials?.map((m: { id: string; name: string; stockKg: number }) => (
                                      <option key={m.id} value={m.id}>{m.name} (رصيد: {m.stockKg} kg)</option>
                                  ))}
                              </select>
                          </div>
                          <div className="col-span-2">
                              <label className="text-xs text-muted-foreground mb-1 block">الوزن (kg)</label>
                              <Input type="number" step="any" {...register(`items.${index}.qtyKg`)} min={0.1} />
                          </div>
                          <div className="col-span-2">
                              <label className="text-xs text-muted-foreground mb-1 block">سعر الكيلو</label>
                              <Input type="number" step="0.1" {...register(`items.${index}.pricePerKg`)} />
                          </div>
                          <div className="col-span-2">
                              <label className="text-xs text-muted-foreground mb-1 block">خصم</label>
                              <Input type="number" {...register(`items.${index}.discount`)} />
                          </div>
                          <div className="col-span-1 pt-6 text-center">
                              <Button type="button" variant="ghost" size="icon" className="text-red-500" onClick={() => remove(index)}>
                                  <Trash2 className="h-4 w-4" />
                              </Button>
                          </div>
                      </div>
                  ))}
              </CardContent>
          </Card>

          <Card>
              <CardContent className="pt-6">
                  <div className="flex flex-col gap-3 max-w-sm mr-auto bg-muted/10 p-4 rounded-lg">
                      <div className="flex justify-between text-sm">
                          <span>إجمالي الخامات:</span>
                          <span className="font-bold">{itemsTotal.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                          <span className="text-sm">خصم إضافي:</span>
                          <Input type="number" className="w-24 h-8 text-left" {...register("discountTotal")} />
                      </div>
                      <div className="flex justify-between text-lg font-bold border-t pt-2">
                          <span>الصافي:</span>
                          <span>{finalTotal.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-2">
                          <span className="text-sm">المدفوع:</span>
                          <Input type="number" className="w-24 text-left" {...register("paid")} />
                      </div>
                      <div className="flex justify-between text-red-600 font-bold border-t pt-2 text-lg">
                          <span>المتبقي:</span>
                          <span>{remaining.toLocaleString()}</span>
                      </div>
                  </div>
              </CardContent>
              <div className="p-6 border-t bg-muted/20 flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => router.back()}>إلغاء</Button>
                  <Button type="submit" size="lg">حفظ الفاتورة</Button>
              </div>
          </Card>
       </form>
    </div>
  );
}
