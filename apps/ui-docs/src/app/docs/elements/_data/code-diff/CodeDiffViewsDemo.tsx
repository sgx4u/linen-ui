"use client";

import { type JSX, useState } from "react";
import { Columns2Icon, Rows2Icon } from "lucide-react";

import { CodeDiff } from "@/components/ui/code-diff";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const before = `:root {
    --background: #ffffff;
    --foreground: #262626;
    --primary: #27272a;
    --secondary: #4f46e5;
    --success: #22c55e;
    --warn: #fbbf24;
    --danger: #ef4444;
    --muted: #d4d4d4;
    --radius: 0.5rem;
}

.dark {
    --background: #171717;
    --foreground: #fafafa;
    --secondary: #818cf8;
}
`;

const after = `:root {
    --background: #ffffff;
    --foreground: #262626;
    --primary: #115e59;
    --secondary: #0d9488;
    --success: #22c55e;
    --warn: #fbbf24;
    --danger: #ef4444;
    --muted: #d4d4d4;
    --radius: 0.75rem;
}

.dark {
    --background: #171717;
    --foreground: #fafafa;
    --secondary: #2dd4bf;
    --secondary-foreground: #042f2e;
}
`;

export function CodeDiffViewsDemo(): JSX.Element {
    const [view, setView] = useState<"split" | "unified">("split");

    return (
        <CodeDiff
            before={before}
            after={after}
            language="css"
            fileName="globals.css"
            view={view}
            contextLines={1}
            className="mt-4 w-full"
            actions={
                <ToggleGroup
                    label="View"
                    size="icon-sm"
                    value={[view]}
                    onValueChange={([next]) => {
                        if (next === "split" || next === "unified")
                            setView(next);
                    }}
                >
                    <ToggleGroupItem value="split" aria-label="Side by side">
                        <Columns2Icon aria-hidden="true" />
                    </ToggleGroupItem>
                    <ToggleGroupItem value="unified" aria-label="One column">
                        <Rows2Icon aria-hidden="true" />
                    </ToggleGroupItem>
                </ToggleGroup>
            }
        />
    );
}
