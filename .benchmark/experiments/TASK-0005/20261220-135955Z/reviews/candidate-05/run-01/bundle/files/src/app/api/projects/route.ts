import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { projectSchema, projectStatusSchema, publishedProjectSchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") ?? undefined;
  const authorId = searchParams.get("authorId") ?? undefined;
  const q = searchParams.get("q") ?? undefined;

  const auth = await getAuthUser();

  const projects = await prisma.craftProject.findMany({
    where: {
      status: "PUBLISHED",
      ...(category ? { category } : {}),
      ...(authorId ? { authorId } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { description: { contains: q } },
              { materials: { some: { name: { contains: q } } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true } },
      materials: true,
      tools: true,
      steps: { orderBy: { order: "asc" } },
      _count: { select: { likes: true, comments: true } },
      likes: auth ? { where: { userId: auth.sub }, select: { id: true } } : false,
      savedProjects: auth ? { where: { userId: auth.sub }, select: { id: true } } : false,
    },
  });

  const data = projects.map((p) => ({
    ...p,
    likedByMe: Array.isArray(p.likes) ? p.likes.length > 0 : false,
    savedByMe: Array.isArray(p.savedProjects) ? p.savedProjects.length > 0 : false,
    likes: undefined,
    savedProjects: undefined,
  }));

  return NextResponse.json({ projects: data });
}

export async function POST(req: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    const rawStatus =
      body !== null && typeof body === "object" && !Array.isArray(body) && "status" in body
        ? body.status
        : undefined;
    let targetStatus: "DRAFT" | "PUBLISHED" = "PUBLISHED";
    if (rawStatus !== undefined) {
      const statusParsed = projectStatusSchema.safeParse(rawStatus);
      if (!statusParsed.success) {
        return NextResponse.json(
          { error: { status: ["Invalid project status"] } },
          { status: 400 }
        );
      }
      targetStatus = statusParsed.data;
    }

    const parsed = (targetStatus === "DRAFT" ? projectSchema : publishedProjectSchema).safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const project = await prisma.craftProject.create({
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        mediaUrls: JSON.stringify(data.mediaUrls),
        status: targetStatus,
        estimatedDuration: data.estimatedDuration ?? null,
        difficulty: data.difficulty ?? null,
        authorId: auth.sub,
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

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}