import type { JSX } from "react";

import { CodeBlock } from "@/components/ui/code-block";

const code = `import { Card, CardTitle } from "@/components/ui/card";

// A card that links to the page of one element.
export function ElementCard({ name }: { name: string }) {
    const href = "/docs/elements/" + name.toLowerCase();

    return (
        <a href={href}>
            <Card variant="lift">
                <CardTitle>{name}</CardTitle>
            </Card>
        </a>
    );
}`;

export function CodeBlockDefaultDemo(): JSX.Element {
    return <CodeBlock code={code} className="w-full max-w-xl" />;
}
