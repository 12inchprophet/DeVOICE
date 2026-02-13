import { z } from "zod";

const walletAddress = z.string().regex(/^0x[a-fA-F0-9]{40}$/);
const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const profileSchema = z.object({
  name: z.string().min(1),
  logoUrl: z.string().url().optional().or(z.literal("")),
  email: z.string().email(),
  payoutWallet: walletAddress,
});

export const invoiceItemSchema = z.object({
  description: z.string().min(1),
  qty: z.number().positive(),
  unitPrice: z.number().nonnegative(),
  lineTotal: z.number().nonnegative(),
});

export const invoiceSchema = z.object({
  invoiceNumber: z.string().min(1),
  client: z.string().min(1),
  invoiceDate: dateString,
  dueDate: dateString,
  taxPercent: z.number().min(0),
  subtotal: z.number().nonnegative(),
  total: z.number().nonnegative(),
  currency: z.string().min(1),
  status: z.enum(["draft", "sent", "paid", "overdue"]),
  businessSnapshot: z.object({
    name: z.string(),
    logoUrl: z.string().optional().nullable(),
    email: z.string().email(),
    payoutWallet: walletAddress,
  }),
  items: z.array(invoiceItemSchema).min(1),
});

export const walletHeaderSchema = z.object({
  walletAddress,
});
