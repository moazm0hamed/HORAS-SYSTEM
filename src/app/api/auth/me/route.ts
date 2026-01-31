import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { errorResponse } from "@/lib/api-utils";

export async function GET() {
  try {
    const userId = headers().get("x-user-id");
    const factoryId = headers().get("x-factory-id");

    if (!userId || !factoryId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { factory: true }
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    return NextResponse.json({
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
        factory: {
            id: user.factory.id,
            name: user.factory.name
        }
    });
  } catch (error) {
    return errorResponse(error);
  }
}
