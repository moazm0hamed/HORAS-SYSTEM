"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "كلمة المرور الحالية مطلوبة"),
  newPassword: z.string().min(6, "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل"),
  confirmPassword: z.string()
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "كلمات المرور غير متطابقة",
  path: ["confirmPassword"]
});

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const { data: user, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: () => fetch("/api/auth/me").then(r => r.json())
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(passwordSchema)
  });

  const onSubmitPassword = async (data: any) => {
      setSuccess("");
      setError("");
      // API call to change password - I need to implement this API
      const res = await fetch("/api/auth/change-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
      });
      const json = await res.json();
      if (res.ok) {
          setSuccess("تم تغيير كلمة المرور بنجاح");
          reset();
      } else {
          setError(json.error || "فشل تغيير كلمة المرور");
      }
  };

  if (isLoading) return <div className="p-10 text-center">جاري التحميل...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">إعدادات النظام</h1>

      {/* Factory Info */}
      <Card>
          <CardHeader>
              <CardTitle>بيانات المصنع</CardTitle>
              <CardDescription>معلومات المصنع الخاص بك</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                      <label className="text-xs text-muted-foreground">اسم المصنع</label>
                      <Input value={user?.factory?.name} readOnly className="bg-muted/50" />
                  </div>
                  <div className="space-y-1">
                      <label className="text-xs text-muted-foreground">معرف المصنع (Factory ID)</label>
                      <Input value={user?.factory?.id} readOnly className="bg-muted/50 font-mono" />
                      <p className="text-[10px] text-muted-foreground">استخدم هذا المعرف لتسجيل الدخول</p>
                  </div>
              </div>
          </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
          <CardHeader>
              <CardTitle>تغيير كلمة المرور</CardTitle>
              <CardDescription>قم بتحديث كلمة المرور الخاصة بحساب الأدمن</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit(onSubmitPassword)}>
              <CardContent className="space-y-4">
                  {success && <p className="p-3 text-sm text-green-600 bg-green-50 rounded border border-green-200">{success}</p>}
                  {error && <p className="p-3 text-sm text-red-600 bg-red-50 rounded border border-red-200">{error}</p>}
                  
                  <div className="space-y-2">
                      <label className="text-sm font-medium">كلمة المرور الحالية</label>
                      <Input type="password" {...register("currentPassword")} />
                      {errors.currentPassword && <p className="text-xs text-red-500">{String(errors.currentPassword.message)}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                          <label className="text-sm font-medium">كلمة المرور الجديدة</label>
                          <Input type="password" {...register("newPassword")} />
                          {errors.newPassword && <p className="text-xs text-red-500">{String(errors.newPassword.message)}</p>}
                      </div>
                      <div className="space-y-2">
                          <label className="text-sm font-medium">تأكيد كلمة المرور</label>
                          <Input type="password" {...register("confirmPassword")} />
                          {errors.confirmPassword && <p className="text-xs text-red-500">{String(errors.confirmPassword.message)}</p>}
                      </div>
                  </div>
              </CardContent>
              <div className="p-6 border-t flex justify-end">
                  <Button type="submit" disabled={isSubmitting}>حفظ كلمة المرور الجديدة</Button>
              </div>
          </form>
      </Card>

      {/* Logout */}
      <Card className="border-red-100 italic">
          <CardContent className="pt-6 flex justify-between items-center">
              <span className="text-sm text-muted-foreground">هل تريد تسجيل الخروج؟</span>
              <Button variant="outline" className="text-red-500 border-red-200 hover:bg-red-50" onClick={() => {
                  fetch("/api/auth/logout", { method: "POST" }).then(() => window.location.href = "/login");
              }}>تسجيل الخروج</Button>
          </CardContent>
      </Card>
    </div>
  );
}
