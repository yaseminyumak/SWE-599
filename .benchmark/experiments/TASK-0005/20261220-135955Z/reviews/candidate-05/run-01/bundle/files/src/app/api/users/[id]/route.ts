import { stat } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { profileAvatarSchema, profileBioSchema } from "@/lib/validators";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await getAuthUser();
  const isOwner = auth?.sub === id;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      username: true,
      bio: true,
      avatarUrl: true,
      createdAt: true,
      interests: {
        select: { category: true },
        orderBy: { category: "asc" },
      },
      _count: { select: { followers: true, following: true } },
      projects: {
        where: { status: "PUBLISHED" },
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { likes: true, comments: true } },
          ...(auth
            ? {
                likes: { where: { userId: auth.sub }, select: { id: true } },
                savedProjects: { where: { userId: auth.sub }, select: { id: true } },
              }
            : {}),
        },
      },
    },
  });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [follow, ownerSavedRows, ownerDraftRows] = await Promise.all([
    auth
      ? prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: auth.sub, followingId: id } },
          select: { id: true },
        })
      : Promise.resolve(null),
    isOwner
      ? prisma.savedProject.findMany({
          where: { userId: id, project: { status: "PUBLISHED" } },
          orderBy: { createdAt: "desc" },
          select: {
            project: {
              select: {
                id: true,
                title: true,
                description: true,
                category: true,
                difficulty: true,
                mediaUrls: true,
                createdAt: true,
                author: { select: { id: true, name: true, avatarUrl: true } },
                _count: { select: { likes: true, comments: true } },
                likes: { where: { userId: auth.sub }, select: { id: true } },
              },
            },
          },
        })
      : Promise.resolve(null),
    isOwner
      ? prisma.craftProject.findMany({
          where: { authorId: id, status: "DRAFT" },
          orderBy: { updatedAt: "desc" },
          select: {
            id: true,
            title: true,
            description: true,
            category: true,
            difficulty: true,
            mediaUrls: true,
            status: true,
            createdAt: true,
            updatedAt: true,
            _count: { select: { likes: true, comments: true } },
          },
        })
      : Promise.resolve(null),
  ]);

  const projects = user.projects.map((p) => {
    const projectWithRelations = p as typeof p & {
      likes?: { id: string }[];
      savedProjects?: { id: string }[];
    };
    return {
      ...p,
      likedByMe: Array.isArray(projectWithRelations.likes) ? projectWithRelations.likes.length > 0 : false,
      savedByMe: Array.isArray(projectWithRelations.savedProjects) ? projectWithRelations.savedProjects.length > 0 : false,
      likes: undefined,
      savedProjects: undefined,
    };
  });

  const baseUser = {
    id: user.id,
    name: user.name,
    username: user.username,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
    interests: user.interests,
    _count: user._count,
    projects,
    isFollowing: follow !== null,
  };

  if (isOwner && ownerSavedRows) {
    const savedProjects = ownerSavedRows.map(({ project }) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      category: project.category,
      difficulty: project.difficulty,
      mediaUrls: project.mediaUrls,
      createdAt: project.createdAt,
      author: project.author,
      _count: project._count,
      likedByMe: Array.isArray(project.likes) ? project.likes.length > 0 : false,
      savedByMe: true,
    }));

    return NextResponse.json(
      { user: { ...baseUser, savedProjects, drafts: ownerDraftRows ?? [] } },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  return NextResponse.json(
    { user: baseUser },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (auth.sub !== id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = profileBioSchema.or(profileAvatarSchema).safeParse(body);
  if (!parsed.success) {
    const isAvatar = body !== null && typeof body === "object" && "avatarUrl" in body;
    return NextResponse.json({ error: isAvatar ? "Invalid avatar" : "Invalid bio" }, { status: 400 });
  }

  try {
    if ("avatarUrl" in parsed.data) {
      try {
        const file = await stat(path.join(process.cwd(), "data", "uploads", path.basename(parsed.data.avatarUrl)));
        if (!file.isFile()) return NextResponse.json({ error: "Invalid avatar" }, { status: 400 });
      } catch (error) {
        if (error instanceof Error && "code" in error && error.code === "ENOENT") {
          return NextResponse.json({ error: "Invalid avatar" }, { status: 400 });
        }
        throw error;
      }
    }
    const updated = await prisma.user.updateMany({
      where: { id },
      data: parsed.data,
    });
    if (!updated.count) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ user: { id, ...parsed.data } });
  } catch (error) {
    console.error("Unable to update profile", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}