import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function updateSaved(params: Promise<{ id: string }>, saved: boolean) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: auth.sub }, select: { id: true } });
      if (!user) return { error: "Unauthorized", status: 401 } as const;
      if (saved) {
        const project = await tx.craftProject.findFirst({
          where: { id, status: "PUBLISHED" }, select: { id: true },
        });
        if (!project) return { error: "Not found", status: 404 } as const;
        await tx.savedProject.upsert({
          where: { userId_projectId: { userId: auth.sub, projectId: id } },
          create: { userId: auth.sub, projectId: id },
          update: {},
        });
      } else {
        await tx.savedProject.deleteMany({ where: { userId: auth.sub, projectId: id } });
      }
      return { savedByMe: saved } as const;
    });
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Unable to update saved project", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return updateSaved(params, true);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return updateSaved(params, false);
}
