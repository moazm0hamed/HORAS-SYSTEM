"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Plus } from "lucide-react";

export default function CreateSalePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const { data: customers } = useQuery({ queryKey: ["customers"], queryFn: () => fetch("/api/customers").then(r => r.json()) });
  const { data: products } = useQuery({ queryKey: ["products"], queryFn: () => fetch("/api/products").then(r => r.json()) });

  const { register, control, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      customerId: "",
      date: new Date().toISOString().split('T')[0],
      items: [{ productId: "", qtyBags: 1, pricePerBag: 0, discount: 0 }],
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
    return sum + (item.qtyBags * item.pricePerBag) - (item.discount || 0);
  }, 0);
  const finalTotal = itemsTotal - Number(discountTotal);
  const remaining = finalTotal - Number(paid);

  interface FormValues {
    customerId: string;
    date: string;
    items: { productId: string; qtyBags: number; pricePerBag: number; discount: number }[];
    paid: number;
    discountTotal: number;
  }

  const onSubmit = async (data: FormValues) => {
     const res = await fetch("/api/sales", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
            ...data,
            items: data.items.map((i) => ({
                ...i,
                qtyBags: Number(i.qtyBags),
                pricePerBag: Number(i.pricePerBag),
                discount: Number(i.discount)
            })),
            paid: Number(data.paid),
            discountTotal: Number(data.discountTotal)
         })
     });
     if (res.ok) {
         queryClient.invalidateQueries({ queryKey: ["sales"] });
         queryClient.invalidateQueries({ queryKey: ["products"] }); // Stock updated
         queryClient.invalidateQueries({ queryKey: ["customers"] }); // Ledger updated
         router.push("/sales");
     } else {
         alert("فشل حفظ الفاتورة");
     }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
       <h1 className="text-2xl font-bold">فاتورة مبيعات جديدة</h1>
       <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Card>
             <CardHeader><CardTitle>بيانات الفاتورة</CardTitle></CardHeader>
             <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                     <label className="text-sm font-medium">العميل</label>
                     <select {...register("customerId", { required: true })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                         <option value="">اختر عميل...</option>
                         {customers?.map((c: { id: string, name: string }) => (
                             <option key={c.id} value={c.id}>{c.name}</option>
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
                  <CardTitle className="text-lg">المنتجات</CardTitle>
                  <Button type="button" onClick={() => append({ productId: "", qtyBags: 1, pricePerBag: 0, discount: 0 })} size="sm">
                      <Plus className="ml-2 h-4 w-4" /> إضافة منتج
                  </Button>
              </CardHeader>
              <CardContent className="space-y-4 p-4">
                  {fields.map((field, index) => (
                      <div key={field.id} className="grid grid-cols-12 gap-2 items-end border-b pb-4 last:border-0">
                          <div className="col-span-4">
                              <label className="text-xs text-muted-foreground mb-1 block">المنتج</label>
                              <select 
                                {...register(`items.${index}.productId`, { 
                                    required: true,
                                    onChange: (e) => {
                                        const prod = products?.find((p: { id: string, sellPricePerBag: number }) => p.id === e.target.value);
                                        if (prod) {
                                            setValue(`items.${index}.pricePerBag`, prod.sellPricePerBag);
                                        }
                                    }
                                })} 
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                              >
                                  <option value="">اختر منتج...</option>
                                  {products?.map((p: { id: string, name: string, stockBags: number }) => (
                                      <option key={p.id} value={p.id}>{p.name} (متاح: {p.stockBags})</option>
                                  ))}
                              </select>
                          </div>
                          <div className="col-span-2">
                              <label className="text-xs text-muted-foreground mb-1 block">الكمية</label>
                              <Input type="number" {...register(`items.${index}.qtyBags`)} min={1} />
                          </div>
                          <div className="col-span-2">
                              <label className="text-xs text-muted-foreground mb-1 block">السعر</label>
                              <Input type="number" step="0.5" {...register(`items.${index}.pricePerBag`)} />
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
                          <span>إجمالي المنتجات:</span>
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
