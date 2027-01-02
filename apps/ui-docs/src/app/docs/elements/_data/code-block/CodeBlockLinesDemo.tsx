import type { JSX } from "react";

import { CodeBlock } from "@/components/ui/code-block";

const code = `import { useState } from "react";
import { Switch } from "@/components/ui/switch";

export function DarkMode() {
    const [isDark, setIsDark] = useState(false);

    return (
        <Switch
            label="Dark mode"
            checked={isDark}
            onCheckedChange={setIsDark}
        />
    );
}`;

export function CodeBlockLinesDemo(): JSX.Element {
    return (
        <CodeBlock
            code={code}
            lineNumbers
            markedLines="5, 10-11"
            className="w-full max-w-xl"
        />
    );
}
