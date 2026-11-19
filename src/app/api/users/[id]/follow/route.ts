import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function updateFollow(id: string, followerId: string, follow: boolean) {
  const [follower, target] = await Promise.all([
    prisma.user.findUnique({ where: { id: followerId }, select: { id: true } }),
    prisma.user.findUnique({ where: { id }, select: { id: true } }),
  ]);
  if (!follower) return { error: "Unauthorized", status: 401 } as const;
  if (!target) return { error: "Not found", status: 404 } as const;

  return prisma.$transaction(async (tx) => {
    if (follow) {
      await tx.follow.upsert({
        where: { followerId_followingId: { followerId, followingId: id } },
        create: { followerId, followingId: id },
        update: {},
      });
    } else {
      await tx.follow.deleteMany({ where: { followerId, followingId: id } });
    }

    const followerCount = await tx.follow.count({ where: { followingId: id } });
    return { isFollowing: follow, followerCount } as const;
  });
}

async function handleRequest(
  params: Promise<{ id: string }>,
  follow: boolean
) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    if (auth.sub === id) return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });

    const result = await updateFollow(id, auth.sub, follow);
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Unable to update follow", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleRequest(params, true);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleRequest(params, false);
}
