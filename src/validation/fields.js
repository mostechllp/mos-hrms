// src/validation/fields.js
import { z } from "zod";
import {
  isValidEmail,
  isValidPhone,
  isValidPinCode,
  isValidName,
  phoneLengthMessage,
} from "./primitives";

export const emailField = () =>
  z.string().refine(isValidEmail, { message: "Enter a valid email address." });

export const phoneField = (countryConfig) =>
  z.string().refine((v) => isValidPhone(v, countryConfig), {
    message: phoneLengthMessage(countryConfig),
  });

export const pinCodeField = (countryConfig) =>
  z.string().refine((v) => isValidPinCode(v, countryConfig), {
    message: `Enter a valid ${countryConfig.zipLabel}.`,
  });

export const nameField = () =>
  z.string().refine(isValidName, {
    message: "Only letters, spaces, apostrophes, hyphens or periods.",
  });

export const requiredString = (msg = "This field is required.") =>
  z.string().trim().min(1, { message: msg });