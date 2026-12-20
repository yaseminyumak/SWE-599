import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

const noStore = { "Cache-Control": "private, no-store" };

// Saves are always scoped to the authenticated user; no client-supplied user id is accepted.
export async function PUT(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.craftProject.findUnique({ where: { id }, select: { status: true } });
  if (project?.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    await prisma.savedProject.upsert({
      where: { userId_projectId: { userId: auth.sub, projectId: id } },
      create: { userId: auth.sub, projectId: id },
      update: {},
    });
  } catch (error) {
    // A concurrent identical save already created the record; the state is still "saved".
    const isDuplicate = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
    if (isDuplicate) return NextResponse.json({ saved: true }, { headers: noStore });
    console.error("Unable to save project", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
  return NextResponse.json({ saved: true }, { headers: noStore });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await prisma.savedProject.deleteMany({ where: { userId: auth.sub, projectId: id } });
  } catch (error) {
    console.error("Unable to unsave project", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
  return NextResponse.json({ saved: false }, { headers: noStore });
}
