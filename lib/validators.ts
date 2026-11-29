import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72),
});

export const eventSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(5000),
  venue: z.string().trim().min(2).max(180),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional().or(z.literal("")),
  capacity: z.number().int().positive().max(100000).nullable().optional(),
}).refine((data) => !data.endDate || data.endDate === "" || new Date(data.endDate) > new Date(data.startDate), {
  message: "End date must be after the start date.",
  path: ["endDate"],
});
