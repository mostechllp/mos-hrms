// src/validation/schemas/customerSchema.js
import { z } from "zod";
import { emailField, phoneField, pinCodeField } from "../fields";

const addressSchema = (countryConfig) =>
  z.object({
    attention: z.string().optional(),
    street1: z.string().optional(),
    street2: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    pinCode: pinCodeField(countryConfig),
    phone: phoneField(countryConfig),
    fax: z.string().optional(),
  });

export const createCustomerSchema = (countryConfig) =>
  z.object({
    email: emailField(),
    workPhone: phoneField(countryConfig),
    mobile: phoneField(countryConfig),
    billingAddress: addressSchema(countryConfig),
    shippingAddress: addressSchema(countryConfig),
    // companyName requirement is handled per-type in the form submit
    companyName: z.string().optional(),
  });