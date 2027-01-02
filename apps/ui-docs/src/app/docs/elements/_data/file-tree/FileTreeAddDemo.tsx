"use client";

import { type JSX, useState } from "react";
import { TerminalIcon } from "lucide-react";

import { FileTree } from "@/components/ui/file-tree";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const COMPONENTS: Readonly<Record<string, readonly string[]>> = {
    button: [
        "button-defaults.ts",
        "button-definition.ts",
        "button.tsx",
        "index.ts",
        "name-for.ts",
    ],
    image: ["image-definition.ts", "image.tsx", "index.ts"],
    switch: ["switch-definition.ts", "switch.tsx", "index.ts"],
};

export function FileTreeAddDemo(): JSX.Element {
    const [chosen, setChosen] = useState<readonly string[]>(["button"]);
    const added = chosen.flatMap((name) =>
        (COMPONENTS[name] ?? []).map((file) => ({
            path: `src/components/ui/${name}/${file}`,
            status: "added" as const,
        })),
    );

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <ToggleGroup
                multiple
                label="Components to add"
                size="md"
                value={chosen}
                onValueChange={(names) => {
                    if (names.length > 0) setChosen(names);
                }}
                className="self-start"
            >
                {Object.keys(COMPONENTS).map((name) => (
                    <ToggleGroupItem key={name} value={name}>
                        {name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <p className="flex items-center gap-2 rounded-xl bg-muted-accent p-3 text-sm">
                <TerminalIcon className="size-4 shrink-0" aria-hidden="true" />
                <code className="min-w-0 wrap-break-word">
                    pnpm dlx linen-ui@latest add{" "}
                    {chosen.join(" ")}
                </code>
            </p>
            <FileTree
                label="Files of your project"
                files={["src/app/page.tsx", ...added, "package.json"]}
            />
        </div>
    );
}
