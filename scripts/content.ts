import { z } from "zod";

const text = z.string().trim();
const optionalLink = z.union([z.literal(""), z.httpUrl()]).optional();

function requiredText(draft: boolean) {
  return draft ? text : text.min(1, "Fill this in or keep the entry in draft.");
}

function profileFields(draft: boolean) {
  const required = requiredText(draft);
  return z.strictObject({
    draft: z.literal(draft),
    name: required,
    role: required,
    intro: required,
    email: draft ? z.union([z.literal(""), z.email()]) : z.email(),
    location: text.optional(),
    about: text.optional(),
    resume: optionalLink,
    linkedin: optionalLink,
  });
}

function projectFields(draft: boolean) {
  const required = requiredText(draft);
  return z.strictObject({
    draft: z.literal(draft),
    title: required,
    summary: required,
    role: required,
    period: text.optional(),
    team: text.optional(),
    website: optionalLink,
    github: optionalLink,
    indonesian: z
      .strictObject({
        summary: required,
        role: required,
        alt: text.optional(),
        challenge: required,
        contribution: required,
        outcome: required,
      })
      .optional(),
    cover: z
      .string()
      .regex(/^\/work\/[\w-]+\.(webp|png|jpe?g|avif)$/i)
      .or(z.literal(""))
      .optional(),
    alt: text.optional(),
    challenge: required,
    contribution: required,
    outcome: required,
  });
}

export const profile = z.discriminatedUnion("draft", [
  profileFields(true),
  profileFields(false),
]);
export const project = z.discriminatedUnion("draft", [
  projectFields(true),
  projectFields(false),
]);

export const projectId = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use a name like checkout-research.")
  .refine(
    (id) => !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(id),
    "Choose a name that works on Windows.",
  );
