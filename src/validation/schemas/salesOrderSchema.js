// src/validation/schemas/salesOrderSchema.js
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

export const createSalesOrderSchema = () =>
  z
    .object({
      orderNumber: z.string().trim().min(1, "Sales order number is required."),
      customerId: z
        .any()
        .refine((v) => v !== null && v !== undefined && v !== "", {
          message: "Please select a customer.",
        }),
      reference: z.string().max(60, "Reference is too long.").optional(),
      orderDate: z.string().min(1, "Order date is required."),
      expectedShipmentDate: z.string().optional(),
      items: z
        .array(itemSchema)
        .refine(
          (items) => items.some((it) => it.itemId || (it.name || "").trim()),
          { message: "Add at least one line item." },
        ),
      discount: z.coerce.number().min(0, "Discount cannot be negative."),
      adjustment: z.coerce.number(),
    })
    .refine(
      (data) =>
        !data.expectedShipmentDate ||
        !data.orderDate ||
        data.expectedShipmentDate >= data.orderDate,
      {
        message: "Shipment date must be on or after the order date.",
        path: ["expectedShipmentDate"],
      },
    );