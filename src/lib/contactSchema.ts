import { z } from "zod";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(80, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(120, "Email must be 120 characters or fewer."),
  subject: z
    .string()
    .trim()
    .min(2, "Please add a short subject.")
    .max(120, "Subject must be 120 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters so I have enough context.")
    .max(2000, "Message must be 2,000 characters or fewer."),
  /** Hidden honeypot field — must stay empty for real submissions */
  website: z.string().max(0).optional().default(""),
});

export type ContactPayload = z.input<typeof contactSchema>;
export type ValidatedContact = z.output<typeof contactSchema>;

