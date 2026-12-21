// src/validation/schemas/quoteSchema.js
import { z } from "zod";

const itemSchema = z.object({
  itemId: z.any().nullable(),
  name: z.string().optional(),
  description: z.string().optional(),
  qty: z.coerce.number().min(0, "Qty cannot be negative."),
  rate: z.coerce.number().min(0, "Rate cannot be negative."),
  currency: z.string().min(1, "Currency is required."),
  tax: z.coerce
    .number()
    .min(0, "Tax cannot be negative.")
    .max(100, "Tax cannot exceed 100%."),
});

export const createQuoteSchema = () =>
  z
    .object({
      quoteNumber: z.string().trim().min(1, "Quote number is required."),
      customerId: z.any().refine((v) => v !== null && v !== undefined && v !== "", {
        message: "Please select a customer.",
      }),
      referenceNumber: z
        .string()
        .max(60, "Reference number is too long.")
        .optional(),
      date: z.string().min(1, "Quote date is required."),
      expiryDate: z.string().min(1, "Expiry date is required."),
      items: z
        .array(itemSchema)
        .refine(
          (items) => items.some((it) => it.itemId || (it.name || "").trim()),
          { message: "Add at least one line item." },
        ),
    })
    .refine(
      (data) => !data.expiryDate || !data.date || data.expiryDate >= data.date,
      { message: "Expiry date must be on or after the quote date.", path: ["expiryDate"] },
    );