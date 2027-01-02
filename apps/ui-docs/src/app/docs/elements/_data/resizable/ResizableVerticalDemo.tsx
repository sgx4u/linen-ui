import type { JSX } from "react";

import {
    Resizable,
    ResizableHandle,
    ResizablePanel,
} from "@/components/ui/resizable";

const CODE = `import { Card } from "@/components/ui/card";

export function Welcome() {
    return <Card>Hello from Linen UI</Card>;
}`;

const OUTPUT = `$ npx linen-ui add card
Added card
Your app is ready.`;

export function ResizableVerticalDemo(): JSX.Element {
    return (
        <Resizable
            direction="column"
            size={58}
            min={20}
            max={80}
            className="h-72 w-full max-w-xl overflow-hidden rounded-xl border"
        >
            <ResizablePanel>
                <pre className="w-max p-3 font-mono text-xs">{CODE}</pre>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize the code" />
            <ResizablePanel className="bg-muted-accent">
                <pre className="w-max p-3 font-mono text-xs">{OUTPUT}</pre>
            </ResizablePanel>
        </Resizable>
    );
}
