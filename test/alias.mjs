import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

const root = new URL("../", import.meta.url);

// Plain Node can't resolve the "@/" alias or extensionless imports that Next accepts.
registerHooks({
  resolve(specifier, context, nextResolve) {
    const base = specifier.startsWith("@/") ? root : specifier.startsWith(".") ? context.parentURL : null;
    if (base) {
      const file = new URL(`${specifier.replace(/^@\//, "")}.ts`, base);
      if (existsSync(file)) return nextResolve(file.href, context);
    }
    return nextResolve(specifier, context);
  },
});
