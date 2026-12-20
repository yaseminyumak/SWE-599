import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

const noStore = { "Cache-Control": "private, no-store" };

export async function PUT(_req: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.craftProject.findFirst({
    where: { id, status: "PUBLISHED" },
    select: { id: true },
  });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // The user always comes from the session, never from the request.
  await prisma.savedProject.upsert({
    where: { userId_projectId: { userId: auth.sub, projectId: id } },
    create: { userId: auth.sub, projectId: id },
    update: {},
  });
  return NextResponse.json({ saved: true }, { headers: noStore });
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.savedProject.deleteMany({ where: { userId: auth.sub, projectId: id } });
  return NextResponse.json({ saved: false }, { headers: noStore });
}
