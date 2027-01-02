import type { JSX } from "react";

import { CodeBlockModule } from "@/components/ui/code-block-module";

const files = [
    {
        name: "home.tsx",
        code: `import { Button } from "@/components/ui/button";

export function Home() {
    return <Button variant="primary">Get started</Button>;
}`,
        markedLines: "4",
    },
    {
        name: "globals.css",
        language: "css",
        code: `:root {
    --primary: oklch(27.4% 0.006 286);
    --radius: 0.5rem;
}`,
    },
    {
        name: "package.json",
        language: "json",
        code: `{
    "name": "my-app",
    "dependencies": {
        "linen-ui": "latest"
    }
}`,
    },
];

export function CodeBlockModuleDemo(): JSX.Element {
    return (
        <CodeBlockModule
            files={files}
            codeProps={{ lineNumbers: true }}
            className="max-w-xl"
        />
    );
}
