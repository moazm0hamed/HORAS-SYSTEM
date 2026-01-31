"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent, CardFooter, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const loginSchema = z.object({
  factoryId: z.string().min(1, "مطلوب معرف المصنع"),
  username: z.string().min(1, "مطلوب اسم المستخدم"),
  password: z.string().min(1, "مطلوب كلمة المرور"),
  rememberMe: z.boolean().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginValues) => {
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "فشل تسجيل الدخول");
      }
      router.push("/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "حدث خطأ غير متوقع";
      setError(message);
    }
  };

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">تسجيل الدخول</CardTitle>
        <CardDescription>أدخل بياناتك للدخول للنظام</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {error && <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">{error}</div>}
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">معرف المصنع</label>
            <Input {...register("factoryId")} placeholder="Factory ID" dir="ltr" />
            {errors.factoryId && <p className="text-xs text-red-500">{errors.factoryId.message}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">اسم المستخدم</label>
            <Input {...register("username")} placeholder="Username" dir="ltr" />
            {errors.username && <p className="text-xs text-red-500">{errors.username.message}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">كلمة المرور</label>
            <Input type="password" {...register("password")} placeholder="Password" dir="ltr" />
            {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="rememberMe" className="h-4 w-4" {...register("rememberMe")} />
            <label htmlFor="rememberMe" className="text-sm cursor-pointer">تذكرني لمدة 30 يوم</label>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "جاري الدخول..." : "دخول"}
          </Button>
          <div className="text-xs text-center text-muted-foreground">
            ليس لديك حساب؟ <Link href="/register" className="underline hover:text-primary">إنشاء مصنع جديد</Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
