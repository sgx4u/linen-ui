import type { JSX } from "react";

import { CodeBlock } from "@/components/ui/code-block";

const code = `import { Button } from "@/components/ui/button";

export function SaveButton() {
    return <Button variant="primary">Save</Button>;
}`;

export function CodeBlockFontDemo(): JSX.Element {
    return (
        <CodeBlock
            code={code}
            font="ui-monospace, Menlo, Consolas, monospace"
            className="w-full max-w-xl"
        />
    );
}
