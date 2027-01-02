import type { JSX } from "react";

import { CodeBlock } from "@/components/ui/code-block";

const themes = [
    "light",
    "paper",
    "rose",
    "frost",
    "sage",
    "dark",
    "midnight",
    "forest",
    "sunset",
    "contrast",
] as const;

const getCode = (theme: string): string => `// theme="${theme}"
const files = 3;
<Button size="lg">
    Save {files} files
</Button>`;

export function CodeBlockThemesDemo(): JSX.Element {
    return (
        <div className="grid w-full gap-4 tablet:grid-cols-2">
            {themes.map((theme) => (
                <CodeBlock
                    key={theme}
                    code={getCode(theme)}
                    theme={theme}
                    label={theme}
                    controls={false}
                />
            ))}
        </div>
    );
}
