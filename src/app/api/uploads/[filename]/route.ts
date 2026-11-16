import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { UPLOAD_FILENAME_PATTERN } from "@/lib/uploads";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;
  if (!UPLOAD_FILENAME_PATTERN.test(filename)) {
    return new NextResponse(null, { status: 404 });
  }

  try {
    const image = await readFile(path.join(process.cwd(), "data", "uploads", filename));
    return new NextResponse(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/webp",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return new NextResponse(null, { status: 404 });
    }
    console.error("Unable to read uploaded image", error);
    return new NextResponse(null, { status: 500 });
  }
}
