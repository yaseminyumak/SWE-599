import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from "@/lib/uploads";

export async function POST(request: NextRequest) {
  if (!await getAuthUser()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const contentType = request.headers.get("content-type");
  if (!IMAGE_MIME_TYPES.some((type) => type === contentType)) {
    return NextResponse.json({ error: "Unsupported image type" }, { status: 415 });
  }
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Image is too large" }, { status: 413 });
  }
  if (!request.body) {
    return NextResponse.json({ error: "Image is required" }, { status: 400 });
  }

  try {
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_IMAGE_BYTES) {
        await reader.cancel();
        return NextResponse.json({ error: "Image is too large" }, { status: 413 });
      }
      chunks.push(value);
    }

    let output: Buffer;
    try {
      const image = sharp(Buffer.concat(chunks), { limitInputPixels: 40_000_000, failOn: "warning" });
      const metadata = await image.metadata();
      const expectedFormat = contentType === "image/jpeg" ? "jpeg" : contentType?.slice(6);
      if (metadata.format !== expectedFormat) {
        return NextResponse.json({ error: "Invalid image" }, { status: 400 });
      }
      output = await image.rotate().webp({ quality: 85 }).toBuffer();
    } catch (error) {
      console.warn("Invalid image upload", error);
      return NextResponse.json({ error: "Invalid image" }, { status: 400 });
    }

    const directory = path.join(process.cwd(), "data", "uploads");
    const filename = `${randomUUID()}.webp`;
    await mkdir(directory, { recursive: true, mode: 0o700 });
    await writeFile(path.join(directory, filename), output, { flag: "wx", mode: 0o600 });
    return NextResponse.json({ url: `/api/uploads/${filename}` }, { status: 201 });
  } catch (error) {
    console.error("Image upload failed", error);
    return NextResponse.json({ error: "Image upload failed" }, { status: 500 });
  }
}
