import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { z } from "zod";

const registerSchema = z.object({
  factoryName: z.string().min(2),
  adminName: z.string().min(2),
  username: z.string().min(3),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);

    const passwordHash = await hashPassword(data.password);

    const result = await prisma.$transaction(async (tx) => {
      const factory = await tx.factory.create({
        data: {
          name: data.factoryName,
        },
      });

      const user = await tx.user.create({
        data: {
          factoryId: factory.id,
          name: data.adminName,
          username: data.username,
          passwordHash: passwordHash,
          role: "ADMIN",
        },
      });

      return { factory, user };
    });

    return NextResponse.json({ success: true, factoryId: result.factory.id, userId: result.user.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
