import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const [user, project] = await Promise.all([
      prisma.user.findUnique({ where: { id: auth.sub }, select: { id: true } }),
      prisma.craftProject.findUnique({ where: { id }, select: { id: true, status: true } }),
    ]);

    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!project || project.status !== "PUBLISHED") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await prisma.savedProject.upsert({
      where: { userId_projectId: { userId: auth.sub, projectId: id } },
      create: { userId: auth.sub, projectId: id },
      update: {},
    });

    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Unable to save project", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const [user, project] = await Promise.all([
      prisma.user.findUnique({ where: { id: auth.sub }, select: { id: true } }),
      prisma.craftProject.findUnique({ where: { id }, select: { id: true } }),
    ]);

    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await prisma.savedProject.deleteMany({
      where: { userId: auth.sub, projectId: id },
    });

    return NextResponse.json({ saved: false });
  } catch (error) {
    console.error("Unable to unsave project", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
