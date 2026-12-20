import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { projectSchema, projectStatusSchema, publishedProjectSchema } from "@/lib/validators";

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

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (project.status !== "PUBLISHED" && auth?.sub !== project.authorId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data = {
    ...project,
    likedByMe: Array.isArray(project.likes) ? project.likes.length > 0 : false,
    savedByMe: Array.isArray(project.savedProjects) ? project.savedProjects.length > 0 : false,
    likes: undefined,
    savedProjects: undefined,
  };

  if (project.status !== "PUBLISHED") {
    return NextResponse.json(
      { project: data },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  return NextResponse.json({ project: data });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.craftProject.findUnique({
    where: { id },
    include: {
      materials: true,
      tools: true,
      steps: { orderBy: { order: "asc" } },
    },
  });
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

    const bodyObj =
      body !== null && typeof body === "object" && !Array.isArray(body)
        ? (body as Record<string, unknown>)
        : null;
    const isStatusOnly = bodyObj !== null && Object.keys(bodyObj).length === 1 && "status" in bodyObj;

    if (isStatusOnly) {
      const statusParsed = projectStatusSchema.safeParse(bodyObj.status);
      if (!statusParsed.success) {
        return NextResponse.json(
          { error: { status: ["Invalid project status"] } },
          { status: 400 }
        );
      }
      const targetStatus = statusParsed.data;

      if (targetStatus === "PUBLISHED") {
        let mediaUrls: unknown = [];
        try {
          mediaUrls = JSON.parse(project.mediaUrls || "[]");
        } catch {
          mediaUrls = [];
        }
        const publishCheck = publishedProjectSchema.safeParse({
          title: project.title,
          description: project.description,
          category: project.category,
          mediaUrls,
          materials: project.materials.map((m) => ({
            name: m.name,
            quantity: m.quantity,
            unit: m.unit,
          })),
          tools: project.tools.map((t) => ({ name: t.name })),
          steps: project.steps.map((s) => ({
            order: s.order,
            title: s.title,
            description: s.description,
            imageUrl: s.imageUrl ?? "",
          })),
          status: "PUBLISHED",
          estimatedDuration: project.estimatedDuration,
          difficulty: project.difficulty,
        });
        if (!publishCheck.success) {
          return NextResponse.json(
            { error: publishCheck.error.flatten().fieldErrors },
            { status: 400 }
          );
        }
      }

      const updated = await prisma.craftProject.update({
        where: { id, authorId: auth.sub, status: project.status },
        data: { status: targetStatus },
        include: {
          author: { select: { id: true, name: true, avatarUrl: true } },
          materials: true,
          tools: true,
          steps: { orderBy: { order: "asc" } },
          _count: { select: { likes: true, comments: true } },
        },
      });
      return NextResponse.json({ project: updated });
    }

    const rawStatus = bodyObj !== null && "status" in bodyObj ? bodyObj.status : undefined;
    let targetStatus: "DRAFT" | "PUBLISHED";
    if (rawStatus !== undefined) {
      const statusParsed = projectStatusSchema.safeParse(rawStatus);
      if (!statusParsed.success) {
        return NextResponse.json(
          { error: { status: ["Invalid project status"] } },
          { status: 400 }
        );
      }
      targetStatus = statusParsed.data;
    } else if (project.status === "DRAFT" || project.status === "PUBLISHED") {
      targetStatus = project.status;
    } else {
      return NextResponse.json(
        { error: { status: ["Invalid project status"] } },
        { status: 400 }
      );
    }

    const parsed = (targetStatus === "PUBLISHED" ? publishedProjectSchema : projectSchema).safeParse(body);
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
        where: { id, authorId: auth.sub, status: project.status },
        data: {
          title: data.title,
          description: data.description,
          category: data.category,
          mediaUrls: JSON.stringify(data.mediaUrls),
          status: targetStatus,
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