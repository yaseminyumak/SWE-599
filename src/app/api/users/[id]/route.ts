import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { profileBioSchema } from "@/lib/validators";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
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
        },
      },
    },
  });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ user });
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
  const parsed = profileBioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bio" }, { status: 400 });
  }

  try {
    const updated = await prisma.user.updateMany({
      where: { id },
      data: { bio: parsed.data.bio },
    });
    if (!updated.count) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ user: { id, bio: parsed.data.bio } });
  } catch (error) {
    console.error("Unable to update profile bio", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}