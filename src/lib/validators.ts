import { z } from "zod";
import { UPLOAD_URL_PATTERN } from "@/lib/uploads";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(101).optional(),
  firstName: z.string().trim().min(2, "First name must be at least 2 characters").max(50).optional(),
  lastName: z.string().trim().min(1, "Last name is required").max(50).optional(),
  username: z.string().trim().normalize("NFC").min(3, "Username must be at least 3 characters")
    .max(30).regex(/^[\p{L}\p{N}_.-]+$/u, "Invalid username")
    .transform((value) => value.toLocaleLowerCase("tr-TR")).optional(),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
}).superRefine((data, ctx) => {
  if (data.firstName !== undefined || data.lastName !== undefined) {
    for (const field of ["firstName", "lastName", "username"] as const) {
      if (data[field] === undefined) {
        ctx.addIssue({ code: "custom", path: [field], message: `${field} is required` });
      }
    }
  }
}).transform((data, ctx) => {
  const name = data.firstName && data.lastName
    ? `${data.firstName} ${data.lastName}`
    : data.name ?? data.username;
  if (!name) {
    ctx.addIssue({ code: "custom", path: ["username"], message: "Username or name is required" });
    return z.NEVER;
  }
  return { ...data, name };
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const profileBioSchema = z.strictObject({
  bio: z.string().trim().nullable().transform((value) => value || null),
});

export const materialSchema = z.object({
  name: z.string().min(1, "Material name required"),
  quantity: z.string().min(1, "Quantity required"),
});

export const toolSchema = z.object({
  name: z.string().min(1, "Tool name required"),
});

export const stepSchema = z.object({
  order: z.number().int().positive(),
  description: z.string().min(1, "Step description required"),
  imageUrl: z.string().url().or(z.string().regex(UPLOAD_URL_PATTERN)).optional().or(z.literal("")),
});

export const projectSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.enum([
    "pottery",
    "knitting",
    "embroidery",
    "woodworking",
    "jewelry",
    "painting",
    "sewing",
    "other",
    "wood-painting-dekopaj",
    "ceramics-clay",
    "yarn-knitting",
    "wood-carving-carpentry",
    "paper-print",
    "jewelry-accessory",
    "candle-soap-natural",
    "sewing-upcycling",
    "resin-glass-decor",
  ]),
  mediaUrls: z.array(z.string().url().or(z.string().regex(UPLOAD_URL_PATTERN))).default([]),
  materials: z.array(materialSchema).default([]),
  tools: z.array(toolSchema).default([]),
  steps: z.array(stepSchema).default([]),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;