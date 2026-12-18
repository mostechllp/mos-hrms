// src/validation/schemas/invoiceSchema.js
import { z } from "zod";

const itemSchema = z
  .object({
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
  })
  .superRefine((item, ctx) => {
    const hasItem = !!item.itemId || (item.name || "").trim().length > 0;
    const hasAnything =
      hasItem ||
      (item.description || "").trim() ||
      Number(item.qty) !== 1 ||
      Number(item.rate) !== 0 ||
      Number(item.tax) !== 0;

    // Every row the user has touched (or that exists) must have an item selected.
    if (!hasItem) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select an item.",
        path: ["itemId"],
      });
    }
  });

export const createInvoiceSchema = ({ existingNumbers = [], currentId = null } = {}) =>
  z
    .object({
      invoiceNumber: z
        .string()
        .trim()
        .min(1, "Invoice number is required.")
        .refine(
          (v) =>
            !existingNumbers.some(
              (n) => String(n.id) !== String(currentId) &&
                     String(n.invoiceNumber ?? n.invoice_number ?? "")
                       .trim().toLowerCase() === v.toLowerCase(),
            ),
          { message: "Invoice number already exists." },
        ),
      customerId: z
        .any()
        .refine((v) => v !== null && v !== undefined && v !== "", {
          message: "Please select a customer.",
        }),
      orderNumber: z.string().max(60, "Order number is too long.").optional(),
      subject: z.string().max(250, "Subject is too long.").optional(),
      invoiceDate: z.string().min(1, "Invoice date is required."),
      dueDate: z.string().optional(),
      items: z.array(itemSchema).min(1, "Add at least one line item."),
      discount: z.coerce.number().min(0, "Discount cannot be negative."),
      adjustment: z.coerce.number(),
    })
    .refine(
      (data) =>
        !data.dueDate || !data.invoiceDate || data.dueDate >= data.invoiceDate,
      {
        message: "Due date must be on or after the invoice date.",
        path: ["dueDate"],
      },
    );