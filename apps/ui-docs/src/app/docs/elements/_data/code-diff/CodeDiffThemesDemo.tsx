import type { JSX } from "react";

import { CodeDiff } from "@/components/ui/code-diff";

const before = `const themes = ["light", "dark"];`;
const after = `const themes = ["light", "dark", "forest"];`;

export function CodeDiffThemesDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-2xl gap-4">
            {(["paper", "forest", "midnight"] as const).map((theme) => (
                <CodeDiff
                    key={theme}
                    before={before}
                    after={after}
                    theme={theme}
                    fileName={theme}
                    label={`The ${theme} theme`}
                    controls={false}
                />
            ))}
        </div>
    );
}
