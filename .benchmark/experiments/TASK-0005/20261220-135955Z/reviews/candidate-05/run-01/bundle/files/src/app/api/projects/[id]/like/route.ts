import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.craftProject.findUnique({ where: { id }, select: { id: true, status: true } });
  if (!project || project.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const existing = await prisma.like.findUnique({
    where: { userId_projectId: { userId: auth.sub, projectId: id } },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({ data: { userId: auth.sub, projectId: id } });
  }

  const count = await prisma.like.count({ where: { projectId: id } });
  return NextResponse.json({ liked: !existing, count });
}