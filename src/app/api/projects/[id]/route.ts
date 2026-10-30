import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { projectSchema } from "@/lib/validators";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await getAuthUser();

  const project = await prisma.craftProject.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, bio: true } },
      materials: true,
      tools: true,
      steps: { orderBy: { order: "asc" } },
      comments: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { id: true, name: true, avatarUrl: true } } },
      },
      _count: { select: { likes: true, comments: true } },
      likes: auth ? { where: { userId: auth.sub }, select: { id: true } } : false,
    },
  });

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data = {
    ...project,
    likedByMe: Array.isArray(project.likes) ? project.likes.length > 0 : false,
    likes: undefined,
  };

  return NextResponse.json({ project: data });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.craftProject.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (project.authorId !== auth.sub) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const data = parsed.data;

    // Replace nested collections
    await prisma.material.deleteMany({ where: { projectId: id } });
    await prisma.tool.deleteMany({ where: { projectId: id } });
    await prisma.step.deleteMany({ where: { projectId: id } });

    const updated = await prisma.craftProject.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        mediaUrls: JSON.stringify(data.mediaUrls),
        materials: { create: data.materials },
        tools: { create: data.tools },
        steps: {
          create: data.steps.map((s, i) => ({
            order: s.order ?? i + 1,
            description: s.description,
            imageUrl: s.imageUrl || null,
          })),
        },
      },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        materials: true,
        tools: true,
        steps: { orderBy: { order: "asc" } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    return NextResponse.json({ project: updated });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.craftProject.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (project.authorId !== auth.sub) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.craftProject.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}