import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, signToken } from "@/lib/auth";
import { z } from "zod";
import { cookies } from "next/headers";

const loginSchema = z.object({
  factoryId: z.string().min(1, "Factory ID is required"),
  username: z.string().min(1),
  password: z.string().min(1),
  rememberMe: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: {
        factoryId_username: {
          factoryId: data.factoryId,
          username: data.username,
        }
      }
    });

    if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json({ error: "User is inactive" }, { status: 403 });
    }

    const payload = { factoryId: user.factoryId, userId: user.id, role: user.role };
    
    // 15 minutes access token, 30 days refresh if remember me, else 1 day refresh?
    const accessExp = "15m";
    const refreshExp = data.rememberMe ? "30d" : "1d";
    
    const accessToken = await signToken(payload, accessExp);
    const refreshToken = await signToken(payload, refreshExp);
    
    cookies().set("accessToken", accessToken, { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === "production", 
      sameSite: "lax", 
      maxAge: 15 * 60 // 15 mins
    });
    
    cookies().set("refreshToken", refreshToken, { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === "production", 
      sameSite: "lax", 
      maxAge: data.rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60
    });
    
    return NextResponse.json({ success: true, user: { name: user.name, role: user.role, factoryId: user.factoryId } });
    
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
