import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, signToken, setAuthCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validators";
import { Prisma } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { name, firstName, lastName, username, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }
    if (username && await prisma.user.findUnique({ where: { username } })) {
      return NextResponse.json({ error: "Username already in use" }, { status: 409 });
    }

    const hashed = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name: firstName && lastName ? `${firstName} ${lastName}` : name,
        firstName,
        lastName,
        username,
        email,
        password: hashed,
      },
    });

    const token = signToken({ sub: user.id, email: user.email });
    await setAuthCookie(token);

    return NextResponse.json(
      { user: { id: user.id, name: user.name, firstName: user.firstName, lastName: user.lastName, username: user.username, email: user.email } },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const target = err.meta?.target;
      const error = Array.isArray(target) && target.includes("username")
        ? "Username already in use"
        : Array.isArray(target) && target.includes("email")
          ? "Email already in use"
          : "Username or email already in use";
      return NextResponse.json({ error }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}