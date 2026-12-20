import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; commentId: string }> }
) {
  const { id, commentId } = await params;
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, userId: true, projectId: true },
    });

    if (!comment || comment.projectId !== id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (comment.userId !== auth.sub) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const result = await prisma.comment.deleteMany({
      where: { id: commentId, projectId: id, userId: auth.sub },
    });
    if (!result.count) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Unable to delete comment", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
