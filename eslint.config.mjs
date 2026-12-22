import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",

    // --- Build artifacts -------------------------------------------------
    // `.open-next/` is the OpenNext/Cloudflare build output: compiled,
    // bundled and *inlined* server code — not source we own. It used to be
    // tracked in git, which leaked env values into the history. It is now
    // gitignored; ignoring it here keeps the lint signal honest (the
    // artifact tree alone accounted for ~700 of the reported errors).
    ".open-next/**",
    "test-results/**",
    "playwright-report/**",
    "coverage/**",

    // --- Frozen archive --------------------------------------------------
    // `archive/legacy-scripts/translate-simple.cjs` has a syntax error at
    // line 2542 in the committed version (a truncated function body). It is
    // kept verbatim for provenance and is not run by the pipeline, so it is
    // excluded here rather than "fixed" — rewriting it would change the
    // historical record it exists to preserve.
    "archive/legacy-scripts/translate-simple.cjs",
  ]),

  // --- Node scripts (CommonJS by design) --------------------------------
  // `scripts/` and `spikes/` are standalone Node CLIs run as
  // `node script.cjs`. CommonJS `require()` is the correct module system for
  // that runtime; rewriting them to ESM is churn with no benefit. We relax
  // only the rules that fight CommonJS and keep every other rule
  // (type-safety included) on.
  //
  // `caughtErrors: "none"` is the rule's own option for "an unused catch
  // binding is not a defect": these scripts log a generic message and move
  // on, and naming the binding is a style choice there.
  {
    files: ["scripts/**/*.cjs", "scripts/**/*.js", "spikes/**/*.cjs", "spikes/**/*.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
      "@typescript-eslint/no-this-alias": "off",
      "@typescript-eslint/no-unused-vars": ["warn", { caughtErrors: "none" }],
    },
  },

  // --- Archived scripts (frozen, kept for provenance only) --------------
  // `archive/legacy-scripts/` is not run by the pipeline and is not
  // maintained. Linting it would mean either rewriting dead code or
  // blanket-ignoring it, so the intent is documented explicitly here
  // instead of being accidental.
  {
    files: ["archive/**/*.cjs", "archive/**/*.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
      "@typescript-eslint/no-this-alias": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": "off",
    },
  },

  // --- Test suite --------------------------------------------------------
  // The Playwright suite evaluates production source in a sandbox and
  // deliberately uses patterns (evaluating a module slice, dynamic requires)
  // that the Next.js rules flag in application code.
  {
    files: ["tests/**/*.ts", "tests/**/*.tsx"],
    rules: {
      "@next/next/no-assign-module-variable": "off",
    },
  },
]);

export default eslintConfig;
