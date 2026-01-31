"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Customer, Supplier } from "@/types";

const formSchema = z.object({
  type: z.enum(["FROM_CUSTOMER", "TO_SUPPLIER"]),
  entityId: z.string().min(1, "يجب اختيار الطرف الثاني"),
  method: z.enum(["CASH", "VODAFONE_CASH", "BANK"]),
  amount: z.coerce.number().min(1, "المبلغ مطلوب"),
  date: z.string().optional(),
  note: z.string().optional(),
});

export function PaymentForm({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {
  const queryClient = useQueryClient();
  const [type, setType] = useState<"FROM_CUSTOMER" | "TO_SUPPLIER">("FROM_CUSTOMER");
  
  const { data: customers } = useQuery({ 
      queryKey: ["customers"], 
      queryFn: () => fetch("/api/customers").then(r => r.json()),
      enabled: type === "FROM_CUSTOMER"
  });
  
  const { data: suppliers } = useQuery({ 
      queryKey: ["suppliers"], 
      queryFn: () => fetch("/api/suppliers").then(r => r.json()),
      enabled: type === "TO_SUPPLIER"
  });

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { 
        type: "FROM_CUSTOMER", 
        entityId: "", 
        method: "CASH", 
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        note: ""
    }
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    
    if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["payments"] });
        queryClient.invalidateQueries({ queryKey: ["customers"] });
        queryClient.invalidateQueries({ queryKey: ["suppliers"] });
        queryClient.invalidateQueries({ queryKey: ["sales"] }); // Updates invoice status
        queryClient.invalidateQueries({ queryKey: ["purchases"] });
        onSuccess();
    } else {
        alert("فشل تسجيل العملية");
    }
  };

  const handleTypeChange = (val: "FROM_CUSTOMER" | "TO_SUPPLIER") => {
      setType(val);
      setValue("type", val);
      setValue("entityId", ""); // Reset selection
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
       <div className="grid grid-cols-2 gap-2 bg-muted p-1 rounded-lg">
          <Button 
            type="button" 
            variant={type === "FROM_CUSTOMER" ? "default" : "ghost"} 
            onClick={() => handleTypeChange("FROM_CUSTOMER")}
            className="w-full"
          >
            استلام من عميل
          </Button>
          <Button 
            type="button" 
            variant={type === "TO_SUPPLIER" ? "default" : "ghost"} 
            onClick={() => handleTypeChange("TO_SUPPLIER")}
            className="w-full"
          >
            دفع لمورد
          </Button>
       </div>
       <input type="hidden" {...register("type")} />

       <div className="space-y-2">
          <label className="text-sm font-medium">
              {type === "FROM_CUSTOMER" ? "العميل" : "المورد"}
          </label>
          <select 
            {...register("entityId")} 
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
             <option value="">اختر...</option>
             {type === "FROM_CUSTOMER" ? (
                 customers?.map((c: Customer) => <option key={c.id} value={c.id}>{c.name}</option>)
             ) : (
                 suppliers?.map((s: Supplier) => <option key={s.id} value={s.id}>{s.name}</option>)
             )}
          </select>
          {errors.entityId && <p className="text-xs text-red-500">{String(errors.entityId.message)}</p>}
       </div>

       <div className="grid grid-cols-2 gap-4">
           <div className="space-y-2">
              <label className="text-sm font-medium">المبلغ</label>
              <Input type="number" step="0.5" {...register("amount")} />
              {errors.amount && <p className="text-xs text-red-500">{String(errors.amount.message)}</p>}
           </div>
           <div className="space-y-2">
              <label className="text-sm font-medium">طريقة الدفع</label>
              <select {...register("method")} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option value="CASH">كاش (نقدي)</option>
                  <option value="VODAFONE_CASH">فودافون كاش</option>
                  <option value="BANK">تحويل بنكي</option>
              </select>
           </div>
       </div>

       <div className="space-y-2">
          <label className="text-sm font-medium">التاريخ</label>
          <Input type="date" {...register("date")} />
       </div>

       <div className="space-y-2">
          <label className="text-sm font-medium">ملاحظات</label>
          <Input {...register("note")} placeholder="بيان الدفعة..." />
       </div>

       <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" type="button" onClick={onCancel}>إلغاء</Button>
          <Button type="submit" disabled={isSubmitting}>تسجيل العملية</Button>
       </div>
    </form>
  );
}
