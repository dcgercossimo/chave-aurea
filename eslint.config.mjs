import js from "@eslint/js";
import vitest from "@vitest/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";

const testFiles = "**/*.{test,spec}.{js,jsx,mjs,cjs,ts,tsx,mts,cts}";

export default defineConfig([
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    extends: [js.configs.recommended],
  },
  ...nextVitals,
  {
    ...vitest.configs.recommended,
    files: [testFiles],
  },
  {
    files: [testFiles, "tests/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
    plugins: { vitest },
    rules: {
      "vitest/no-mocks-import": "error",
      "vitest/no-restricted-vi-methods": [
        "error",
        {
          mock: null,
          doMock: null,
          mockObject: null,
          fn: null,
          spyOn: null,
          stubGlobal: null,
          stubEnv: null,
          useFakeTimers: null,
          setSystemTime: null,
        },
      ],
    },
  },
  prettier,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
