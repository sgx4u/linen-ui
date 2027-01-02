import type { JSX } from "react";

import { CodeBlock } from "@/components/ui/code-block";

const command = "pnpm dlx linen-ui@latest add code-block";

const blocks = [
    { controls: true, label: "All buttons" },
    { controls: "copy", label: "Copy button" },
    { controls: false, label: "No buttons" },
] as const;

export function CodeBlockControlsDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-xl flex-col gap-4">
            {blocks.map(({ controls, label }) => (
                <CodeBlock
                    key={label}
                    code={command}
                    language="bash"
                    label={label}
                    controls={controls}
                />
            ))}
        </div>
    );
}
