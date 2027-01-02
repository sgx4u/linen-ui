import type { JSX } from "react";

import { TabsModule } from "@/components/ui/tabs-module";

const managers = [
    { name: "pnpm", command: "pnpm dlx linen-ui@latest add tabs" },
    { name: "npm", command: "npx linen-ui@latest add tabs" },
    { name: "yarn", command: "yarn dlx linen-ui@latest add tabs" },
    { name: "bun", command: "bunx linen-ui@latest add tabs" },
];

export function TabsModuleDemo(): JSX.Element {
    return (
        <TabsModule
            label="Package manager"
            variant="pill"
            className="max-w-md"
            items={managers.map(({ name, command }) => ({
                value: name,
                label: name,
                content: (
                    <code className="block rounded-xl bg-muted-accent p-3 font-mono text-xs wrap-anywhere">
                        {command}
                    </code>
                ),
            }))}
        />
    );
}
