import { z } from "zod";
import { BUDGETS, CATEGORIES, DEADLINES } from "./types";

const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
const text = (min: number, max: number) =>
  z.string().transform(clean).pipe(z.string().min(min).max(max));

export const enquirySchema = z.object({
  name: text(2, 80),
  email: z.string().transform(clean).pipe(z.string().email().max(120)).transform((e) => e.toLowerCase()),
  whatsapp: z
    .string()
    .transform(clean)
    .refine((v) => /^\+?[\d\s\-()]{8,20}$/.test(v) && v.replace(/\D/g, "").length >= 8 && v.replace(/\D/g, "").length <= 15, {
      message: "Enter a valid number with country code, e.g. +91 98765 43210",
    }),
  category: z.enum(CATEGORIES),
  description: text(20, 5000),
  budget: z.enum(BUDGETS),
  deadline: z.enum(DEADLINES),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const ALLOWED_UPLOADS: Record<string, string[]> = {
  "application/pdf": ["pdf"],
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "text/plain": ["txt"],
  "application/msword": ["doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
};
export const MAX_FILES = 5;
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

export function validateFile(file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const allowedExt = ALLOWED_UPLOADS[file.type];
  if (!allowedExt || !allowedExt.includes(ext)) return `"${file.name}" is not an allowed file type (PDF, DOC/DOCX, TXT, JPG, PNG, WEBP).`;
  if (file.size > MAX_FILE_BYTES) return `"${file.name}" is larger than 5 MB.`;
  if (file.size === 0) return `"${file.name}" is empty.`;
  return null;
}

/** Metadata the browser declares BEFORE uploading directly to storage (files never pass through our server). */
export const fileMetaSchema = z
  .array(z.object({
    name: z.string().min(1).max(200),
    size: z.number().int().positive().max(MAX_FILE_BYTES),
    type: z.string().max(100),
  }))
  .max(MAX_FILES);
export type FileMeta = z.infer<typeof fileMetaSchema>[number];

export function validateMeta(m: FileMeta): string | null {
  const ext = m.name.split(".").pop()?.toLowerCase() ?? "";
  const allowedExt = ALLOWED_UPLOADS[m.type];
  if (!allowedExt || !allowedExt.includes(ext)) return `"${m.name}" is not an allowed file type (PDF, DOC/DOCX, TXT, JPG, PNG, WEBP).`;
  if (m.size > MAX_FILE_BYTES) return `"${m.name}" is larger than 5 MB.`;
  return null;
}

/** Verify file signature (magic bytes) so a renamed .exe can't pass as a PDF/PNG. */
export async function sniffOk(file: File): Promise<boolean> {
  const b = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const starts = (...sig: number[]) => sig.every((v, i) => b[i] === v);
  switch (file.type) {
    case "application/pdf": return starts(0x25, 0x50, 0x44, 0x46);
    case "image/png": return starts(0x89, 0x50, 0x4e, 0x47);
    case "image/jpeg": return starts(0xff, 0xd8, 0xff);
    case "image/webp": return starts(0x52, 0x49, 0x46, 0x46);
    case "application/msword": return starts(0xd0, 0xcf, 0x11, 0xe0);
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document": return starts(0x50, 0x4b);
    case "text/plain": return !b.includes(0);
    default: return false;
  }
}

export const safeFileName = (name: string) =>
  name.normalize("NFKD").replace(/[^\w.\-]+/g, "_").replace(/_+/g, "_").slice(-80) || "file";

export const messageSchema = z.object({ body: text(1, 2000) });

export const proposalResponseSchema = z.object({
  action: z.enum(["accept", "reject", "modify"]),
  note: z.string().transform(clean).pipe(z.string().max(2000)).optional().default(""),
});
