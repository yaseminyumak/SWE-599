import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { projectSchema, publishedProjectSchema } from "@/lib/validators";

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
      savedProjects: auth ? { where: { userId: auth.sub }, select: { id: true } } : false,
    },
  });

  if (!project || (project.status !== "PUBLISHED" && project.authorId !== auth?.sub)) {
    return NextResponse.json({ error: "Not found" }, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }

  const data = {
    ...project,
    likedByMe: Array.isArray(project.likes) ? project.likes.length > 0 : false,
    savedByMe: Array.isArray(project.savedProjects) ? project.savedProjects.length > 0 : false,
    likes: undefined,
    savedProjects: undefined,
  };

  return NextResponse.json({ project: data }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.craftProject.findUnique({ where: { id }, include: { materials: true, tools: true, steps: true } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (project.authorId !== auth.sub) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid project" }, { status: 400 });
    }
    const changes = body as Record<string, unknown>;
    if (changes.status !== undefined && changes.status !== "DRAFT" && changes.status !== "PUBLISHED") {
      return NextResponse.json({ error: { status: ["Invalid status"] } }, { status: 400 });
    }
    if (project.status !== "DRAFT" && project.status !== "PUBLISHED") {
      return NextResponse.json({ error: "Invalid project state" }, { status: 409 });
    }
    if (Object.keys(changes).length === 1 && changes.status === project.status) {
      return NextResponse.json({ error: "Project is already in this state" }, { status: 409 });
    }
    if (Object.keys(changes).length === 1 && changes.status === "DRAFT") {
      const updated = await prisma.craftProject.update({
        where: { id, authorId: auth.sub, status: "PUBLISHED", updatedAt: project.updatedAt },
        data: { status: "DRAFT" },
      });
      return NextResponse.json({ project: updated });
    }
    const status = changes.status ?? project.status;
    const parsed = (status === "PUBLISHED" ? publishedProjectSchema : projectSchema).safeParse({
      ...project,
      mediaUrls: JSON.parse(project.mediaUrls),
      steps: project.steps.map((step) => ({ ...step, imageUrl: step.imageUrl ?? "" })),
      ...changes,
      status,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.material.deleteMany({ where: { projectId: id } });
      await tx.tool.deleteMany({ where: { projectId: id } });
      await tx.step.deleteMany({ where: { projectId: id } });
      return tx.craftProject.update({
        where: { id, authorId: auth.sub, status: project.status, updatedAt: project.updatedAt },
        data: {
          title: data.title,
          description: data.description,
          category: data.category,
          status: data.status,
          mediaUrls: JSON.stringify(data.mediaUrls),
          estimatedDuration: data.estimatedDuration,
          difficulty: data.difficulty,
          materials: { create: data.materials.map((material) => ({ ...material, unit: material.unit || null })) },
          tools: { create: data.tools },
          steps: {
            create: data.steps.map((s, i) => ({
              order: s.order ?? i + 1,
              title: s.title || null,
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
    });

    return NextResponse.json({ project: updated });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Project changed or no longer exists" }, { status: 409 });
    }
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

  try {
    const project = await prisma.craftProject.findUnique({ where: { id }, select: { authorId: true } });
    if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (project.authorId !== auth.sub) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const result = await prisma.craftProject.deleteMany({ where: { id, authorId: auth.sub } });
    if (!result.count) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Unable to delete project", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
