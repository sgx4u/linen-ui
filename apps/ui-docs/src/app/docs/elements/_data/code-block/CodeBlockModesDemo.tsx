import type { JSX } from "react";

import { CodeBlock } from "@/components/ui/code-block";

const code = `/* Your own colors, in light and dark mode. */
:root {
    --primary: oklch(45% 0.2 277);
}

.dark {
    --primary: oklch(78% 0.12 277);
}`;

export function CodeBlockModesDemo(): JSX.Element {
    return (
        <CodeBlock
            code={code}
            language="css"
            theme="paper"
            darkTheme="midnight"
            className="w-full max-w-xl"
        />
    );
}
