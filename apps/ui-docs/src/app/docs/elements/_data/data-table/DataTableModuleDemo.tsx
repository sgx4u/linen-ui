import type { JSX } from "react";

import { DataTableModule } from "@/components/ui/data-table-module";

const elements = [
    ["Button", "Form", "Start an action"],
    ["Card", "Display", "Group what belongs together"],
    ["Chart", "Display", "Show numbers as a picture"],
    ["Checkbox", "Form", "Choose several options"],
    ["Dialog", "Overlay", "Ask before something happens"],
    ["Drawer", "Overlay", "Open more from an edge"],
    ["Field", "Form", "Name an input and show its error"],
    ["Link", "Navigation", "Go to another page"],
    ["Sidebar", "Navigation", "Move around an app"],
    ["Tabs", "Navigation", "Switch between views"],
    ["Toast", "Overlay", "Tell that something is done"],
    ["Tooltip", "Overlay", "Explain a button"],
];

export function DataTableModuleDemo(): JSX.Element {
    return (
        <DataTableModule
            caption="Elements and what they are used for"
            columns={["Element", "Group", "Used to"]}
            rows={elements.flat()}
            pageSize={5}
            searchProps={{ label: "Search elements" }}
            scrollHint
            tableProps={{ pickable: true }}
        />
    );
}
