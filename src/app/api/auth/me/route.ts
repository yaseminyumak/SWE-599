import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ user: null });

  const user = await prisma.user.findUnique({
    where: { id: auth.sub },
    select: { id: true, name: true, firstName: true, lastName: true, username: true, email: true, bio: true, avatarUrl: true },
  });
  return NextResponse.json({ user });
}