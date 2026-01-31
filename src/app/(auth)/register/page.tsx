"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent, CardFooter, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { useState } from "react";

const registerSchema = z.object({
  factoryName: z.string().min(2, "اسم المصنع قصير جداً"),
  adminName: z.string().min(2, "اسم الأدمن قصير جداً"),
  username: z.string().min(3, "اسم المستخدم يجب أن يكون 3 أحرف على الأقل"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [successFactoryId, setSuccessFactoryId] = useState<string | null>(null);
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterValues) => {
    setError("");
    try {
      const res = await fetch("/api/auth/register-factory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "فشل التسجيل");
      }
      setSuccessFactoryId(json.factoryId);
    } catch (err) {
      const message = err instanceof Error ? err.message : "حدث خطأ غير متوقع";
      setError(message);
    }
  };

  if (successFactoryId) {
    return (
      <Card>
        <CardHeader className="text-center">
             <CardTitle className="text-2xl text-green-600">تم التسجيل بنجاح</CardTitle>
             <CardDescription>يرجى حفظ معرف المصنع للدخول</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
            <div className="p-4 bg-muted rounded-md border border-dashed text-xl font-mono select-all">
                {successFactoryId}
            </div>
            <p className="text-sm text-yellow-600 font-bold">
                ⚠️ هذا المعرف مطلوب لتسجيل الدخول.
            </p>
        </CardContent>
        <CardFooter>
            <Button className="w-full" asChild>
                <Link href="/login">الذهاب لصفحة الدخول</Link>
            </Button>
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">تسجيل مصنع جديد</CardTitle>
        <CardDescription>أنشئ حساب لمصنعك وابدأ العمل</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {error && <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">{error}</div>}
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">اسم المصنع</label>
            <Input {...register("factoryName")} placeholder="اسم المصنع" />
            {errors.factoryName && <p className="text-xs text-red-500">{errors.factoryName.message}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">اسم المدير (الأدمن)</label>
            <Input {...register("adminName")} placeholder="الاسم" />
            {errors.adminName && <p className="text-xs text-red-500">{errors.adminName.message}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">اسم المستخدم</label>
            <Input {...register("username")} placeholder="username" dir="ltr" />
            {errors.username && <p className="text-xs text-red-500">{errors.username.message}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">كلمة المرور</label>
            <Input type="password" {...register("password")} placeholder="password" dir="ltr" />
            {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "جاري التسجيل..." : "تسجيل المصنع"}
          </Button>
          <div className="text-xs text-center text-muted-foreground">
            لديك حساب بالفعل؟ <Link href="/login" className="underline hover:text-primary">تسجيل الدخول</Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
