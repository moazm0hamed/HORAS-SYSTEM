"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import { Supplier } from "@/types";

const formSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب"),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

interface SupplierFormProps {
  supplier?: Supplier;
  onSuccess: () => void;
  onCancel: () => void;
}

export function SupplierForm({ supplier, onSuccess, onCancel }: SupplierFormProps) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: supplier?.name || "",
      phone: supplier?.phone || "",
      address: supplier?.address || "",
      notes: supplier?.notes || ""
    }
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const url = supplier ? `/api/suppliers/${supplier.id}` : "/api/suppliers";
    const method = supplier ? "PUT" : "POST";
    
    await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    
    queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
       <div className="space-y-2">
          <label className="text-sm font-medium">الاسم</label>
          <Input {...register("name")} placeholder="اسم المورد" />
          {errors.name && <p className="text-xs text-red-500">{String(errors.name.message)}</p>}
       </div>
       <div className="space-y-2">
          <label className="text-sm font-medium">رقم الهاتف</label>
          <Input {...register("phone")} placeholder="01xxxxxxxxx" dir="ltr" />
       </div>
       <div className="space-y-2">
          <label className="text-sm font-medium">العنوان</label>
          <Input {...register("address")} placeholder="العنوان بالتفصيل" />
       </div>
       <div className="space-y-2">
          <label className="text-sm font-medium">ملاحظات</label>
          <Input {...register("notes")} placeholder="ملاحظات إضافية" />
       </div>
       <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" type="button" onClick={onCancel}>إلغاء</Button>
          <Button type="submit" disabled={isSubmitting}>
             {supplier ? "حفظ التعديلات" : "إضافة مورد"}
          </Button>
       </div>
    </form>
  );
}
