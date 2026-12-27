import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  {
    rules: {
      // Flags the hydration-safe "read client-only values after mount" pattern
      // the site uses on purpose (useOs, ThemeToggle, search ?key=)
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  // Build output - `eslint .` would otherwise lint the exported site's own
  // JS chunks along with the source
  globalIgnores(["out/**", ".next/**"]),
]);
