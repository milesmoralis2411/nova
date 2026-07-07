import { z } from "zod";

export const projectNameSchema = z
  .string()
  .trim()
  .min(1, "Give your project a name.")
  .max(80, "Keep the name under 80 characters.");

export const createProjectSchema = z.object({
  name: projectNameSchema,
  description: z.string().trim().max(280).optional(),
  templateId: z.string().trim().optional(),
});

export const renameProjectSchema = z.object({
  id: z.string().uuid(),
  name: projectNameSchema,
});

export const projectIdSchema = z.object({ id: z.string().uuid() });

export const SORT_OPTIONS = ["recent", "name", "oldest"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
