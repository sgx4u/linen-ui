import type { JSX } from "react";

import { TableModule } from "@/components/ui/table-module";

const commands = [
    ["init", "Sets up the project"],
    ["add", "Copies components"],
    ["list", "Shows all components"],
    ["diff", "Shows what changed"],
    ["update", "Replaces changed ones"],
    ["remove", "Deletes components"],
    ["doctor", "Looks for problems"],
];

export function TableModuleDemo(): JSX.Element {
    return (
        <TableModule
            caption="Commands of linen-ui"
            className="max-w-xl"
            columns={["Command", "What it does"]}
            rows={commands.flat()}
            rowProps={{ className: "hover:bg-muted-accent" }}
        />
    );
}
