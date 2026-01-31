import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { verifyPassword, hashPassword } from "@/lib/auth";
import { errorResponse } from "@/lib/api-utils";
import { z } from "zod";

const passwordSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string()
});

export async function POST(request: Request) {
  try {
    const userId = headers().get("x-user-id");
    const body = await request.json();
    const { currentPassword, newPassword } = passwordSchema.parse(body);

    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const isValid = await verifyPassword(currentPassword, user.passwordHash);
    if (!isValid) return NextResponse.json({ error: "كلمة المرور الحالية غير صحيحة" }, { status: 400 });

    const newHash = await hashPassword(newPassword);
    await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newHash }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
