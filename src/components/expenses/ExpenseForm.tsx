"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";

const formSchema = z.object({
  category: z.string().min(1, "البند مطلوب"),
  amount: z.coerce.number().min(0.01, "المبلغ مطلوب"),
  date: z.string().optional(),
  description: z.string().optional(),
});


import { Expense } from "@/types";

export function ExpenseForm({ expense, onSuccess, onCancel }: { expense?: Expense; onSuccess: () => void; onCancel: () => void }) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: expense?.category || "",
      amount: expense?.amount || 0.01,
      date: expense?.date ? new Date(expense.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      description: expense?.description || "",
    }
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const url = expense ? `/api/expenses/${expense.id}` : "/api/expenses";
    const method = expense ? "PUT" : "POST";
    
    const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    
    if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["expenses"] });
        onSuccess();
    } else {
        alert("فشل حفظ المصروف");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
       <div className="space-y-2">
          <label className="text-sm font-medium">بند المصروف</label>
          <Input {...register("category")} placeholder="مثال: إيجار، كهرباء، صيانة..." />
          {errors.category && <p className="text-xs text-red-500">{String(errors.category.message)}</p>}
       </div>
       <div className="grid grid-cols-2 gap-4">
           <div className="space-y-2">
              <label className="text-sm font-medium">المبلغ</label>
              <Input type="number" step="0.5" {...register("amount")} />
              {errors.amount && <p className="text-xs text-red-500">{String(errors.amount.message)}</p>}
           </div>
           <div className="space-y-2">
              <label className="text-sm font-medium">التاريخ</label>
              <Input type="date" {...register("date")} />
           </div>
       </div>
       <div className="space-y-2">
          <label className="text-sm font-medium">الوصف</label>
          <Input {...register("description")} placeholder="تفاصيل إضافية..." />
       </div>

       <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" type="button" onClick={onCancel}>إلغاء</Button>
          <Button type="submit" disabled={isSubmitting}>حفظ المصروف</Button>
       </div>
    </form>
  );
}
