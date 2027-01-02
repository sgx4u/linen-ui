import type { JSX } from "react";

import { CodeDiff } from "@/components/ui/code-diff";

const patch = `--- a/src/theme.ts
+++ b/src/theme.ts
@@ -12,7 +12,7 @@ export const theme = {
     radius: "0.5rem",
     font: "Inter",
     colors: {
-        primary: "zinc",
+        primary: "teal",
         secondary: "indigo",
     },
 };
@@ -48,4 +48,7 @@ export function applyTheme(theme: Theme) {
     for (const [name, value] of Object.entries(theme.colors)) {
         root.style.setProperty(name, value);
     }
+
+    root.style.setProperty("--radius", theme.radius);
+    root.style.setProperty("--font-sans", theme.font);
 }
`;

export function CodeDiffPatchDemo(): JSX.Element {
    return (
        <CodeDiff
            patch={patch}
            language="ts"
            fileName="src/theme.ts"
            className="w-full max-w-2xl"
        />
    );
}
