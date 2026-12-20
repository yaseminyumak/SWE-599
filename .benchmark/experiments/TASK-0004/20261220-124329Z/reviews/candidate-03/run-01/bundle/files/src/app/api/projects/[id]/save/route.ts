import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function PUT(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const project = await prisma.craftProject.findUnique({
    where: { id },
    select: { id: true, status: true },
  });
  if (!project || project.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.savedProject.upsert({
    where: { userId_projectId: { userId: auth.sub, projectId: id } },
    create: { userId: auth.sub, projectId: id },
    update: {},
  });

  return NextResponse.json({ saved: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await prisma.savedProject.deleteMany({
    where: { userId: auth.sub, projectId: id },
  });

  return NextResponse.json({ saved: false });
}
