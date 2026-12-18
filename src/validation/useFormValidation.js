// src/validation/useFormValidation.js
import { useMemo, useState, useCallback } from "react";

/**
 * @param {() => import("zod").ZodTypeAny} buildSchema - returns a Zod schema
 * @param {object} data - the form data object
 * @param {any[]} deps - extra deps that affect the schema (e.g. countryConfig)
 */
export function useFormValidation(buildSchema, data, deps = []) {
  const [touched, setTouched] = useState({});

  const markTouched = useCallback(
    (key) => setTouched((t) => (t[key] ? t : { ...t, [key]: true })),
    [],
  );

  const allErrors = useMemo(() => {
    const schema = buildSchema();
    const result = schema.safeParse(data);
    if (result.success) return {};
    const errs = {};
    for (const issue of result.error.issues) {
      const path = issue.path.join(".");
      if (!errs[path]) errs[path] = issue.message;
    }
    return errs;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, ...deps]);

  const liveErrors = useMemo(() => {
    const visible = {};
    for (const k of Object.keys(allErrors)) {
      if (touched[k]) visible[k] = allErrors[k];
    }
    return visible;
  }, [allErrors, touched]);

  const validateAll = useCallback(() => {
    const keys = Object.keys(allErrors);
    if (keys.length > 0) {
      setTouched((t) => {
        const next = { ...t };
        for (const k of keys) next[k] = true;
        return next;
      });
    }
    return allErrors;
  }, [allErrors]);

  return { liveErrors, allErrors, markTouched, validateAll, touched };
}