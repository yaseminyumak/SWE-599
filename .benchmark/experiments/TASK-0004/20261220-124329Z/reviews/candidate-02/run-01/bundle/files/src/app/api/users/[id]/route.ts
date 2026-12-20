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
          savedProjects: auth ? { where: { userId: auth.sub }, select: { id: true } } : false,
        },
      },
    },
  });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const follow = auth ? await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: auth.sub, followingId: id } },
    select: { id: true },
  }) : null;
  // Saved projects are private: only the profile owner receives them.
  const savedProjects = auth?.sub === id ? (await prisma.savedProject.findMany({
    where: { userId: id, project: { status: "PUBLISHED" } },
    orderBy: { createdAt: "desc" },
    select: {
      project: {
        include: {
          author: { select: { id: true, name: true, avatarUrl: true } },
          _count: { select: { likes: true, comments: true } },
        },
      },
    },
  })).map(({ project }) => ({ ...project, savedByMe: true })) : undefined;
  return NextResponse.json(
    {
      user: {
        ...user,
        projects: user.projects.map(({ savedProjects: mySaves, ...project }) => ({
          ...project,
          savedByMe: Array.isArray(mySaves) && mySaves.length > 0,
        })),
        isFollowing: follow !== null,
        ...(savedProjects ? { savedProjects } : {}),
      },
    },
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