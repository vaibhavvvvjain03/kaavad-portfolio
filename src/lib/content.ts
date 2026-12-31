import { z } from "zod";
import rawContent from "../../content/projects.json";

const ownerSchema = z.object({
  name: z.string().min(1),
  title: z.string().min(1),
  focus: z.string().min(1),
  tagline: z.string().min(1),
  endingLine: z.string().min(1),
  githubUrl: z.string().url(),
  email: z.string().email().nullable(),
  resumeUrl: z.string().url().nullable(),
  bio: z.string().min(1),
});

const hintsSchema = z.object({
  closed: z.string().min(1),
  opening: z.string().min(1),
  open: z.string().min(1),
  popup: z.string().min(1),
});

const soundLabelsSchema = z.object({
  mutedLabel: z.string().min(1),
  unmutedLabel: z.string().min(1),
});

const projectItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  summary: z.string().min(1),
  stack: z.array(z.string().min(1)).min(1),
  liveUrl: z.string().url().nullable(),
  repoUrl: z.string().url(),
  status: z.string().min(1),
});

const contentSchema = z.object({
  owner: ownerSchema,
  phase: z.number().int().nonnegative(),
  hints: hintsSchema,
  skipTabLabel: z.string().min(1),
  backLabel: z.string().min(1),
  sound: soundLabelsSchema,
  projects: z.array(projectItemSchema),
});

export type ProjectItem = z.infer<typeof projectItemSchema>;
export type ContentData = z.infer<typeof contentSchema>;

const validatedContent: ContentData = contentSchema.parse(rawContent);

export function getContent(): ContentData {
  return validatedContent;
}
