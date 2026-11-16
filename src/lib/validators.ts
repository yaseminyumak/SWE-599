import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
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
  imageUrl: z.string().url().optional().or(z.literal("")),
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
  mediaUrls: z.array(z.string().url()).default([]),
  materials: z.array(materialSchema).default([]),
  tools: z.array(toolSchema).default([]),
  steps: z.array(stepSchema).default([]),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;