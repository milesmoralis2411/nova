import { z } from "zod";

/** A project file path: absolute, no spaces, sane characters. */
export const filePathSchema = z
  .string()
  .trim()
  .min(2, "Path is required.")
  .max(200, "Path is too long.")
  .regex(/^\/[A-Za-z0-9._\-/]+$/, "Use an absolute path like /components/Hero.tsx.")
  .refine((p) => !p.endsWith("/"), "Path cannot end with a slash.")
  .refine((p) => !p.includes("//"), "Path cannot contain empty segments.");

export const updateFileSchema = z.object({
  projectId: z.string().uuid(),
  path: filePathSchema,
  content: z.string().max(500_000, "File is too large."),
});

export const createFileSchema = z.object({
  projectId: z.string().uuid(),
  path: filePathSchema,
  content: z.string().max(500_000).optional(),
});

export const renameFileSchema = z.object({
  projectId: z.string().uuid(),
  path: filePathSchema,
  newPath: filePathSchema,
});

export const deleteFileSchema = z.object({
  projectId: z.string().uuid(),
  path: filePathSchema,
});

export type UpdateFileInput = z.infer<typeof updateFileSchema>;
export type CreateFileInput = z.infer<typeof createFileSchema>;
export type RenameFileInput = z.infer<typeof renameFileSchema>;
export type DeleteFileInput = z.infer<typeof deleteFileSchema>;
