import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";
import {
    DataTable,
    DataTableSearch,
    useDataTable,
} from "@/components/ui/data-table";

import { Cursor, Panel, Plane, Scene } from "../frame";

const ROWS = [
    { name: "Button", group: "Form", status: "Ready" },
    { name: "Calendar", group: "Form", status: "In review" },
    { name: "Card", group: "Display", status: "Ready" },
    { name: "Dialog", group: "Overlay", status: "Ready" },
    { name: "Drawer", group: "Overlay", status: "Draft" },
    { name: "Field", group: "Form", status: "Ready" },
    { name: "Sidebar", group: "Navigation", status: "In review" },
    { name: "Tabs", group: "Navigation", status: "Ready" },
];

const LOOKS = {
    Ready: "success-light",
    "In review": "warn-light",
    Draft: "muted-light",
} as const;

export const actions = [
    { type: "click", target: "tbody input[type=checkbox] >> nth=1" },
    { type: "click", target: "tbody input[type=checkbox] >> nth=2" },
] as const;

export default function DataTableScene(): JSX.Element {
    const table = useDataTable({
        rows: ROWS,
        idOf: (row) => row.name,
        defaultSort: [{ column: "name", descending: false }],
        columns: [
            {
                id: "name",
                header: "Component",
                value: (row) => row.name,
                width: 180,
            },
            {
                id: "group",
                header: "Group",
                value: (row) => row.group,
                width: 150,
            },
            {
                id: "status",
                header: "Status",
                value: (row) => row.status,
                draw: ({ status }) => (
                    <Badge variant={LOOKS[status as keyof typeof LOOKS]}>
                        {status}
                    </Badge>
                ),
                width: 130,
            },
        ],
    });

    return (
        <Scene tone={2} toneEnd={9} pattern="grid">
            <Plane
                x={690}
                y={420}
                width={560}
                scale={1.9}
                tiltY={-14}
                tiltX={6}
            >
                <Panel className="space-y-3 p-4">
                    <DataTableSearch table={table} label="Search components" />
                    <DataTable table={table} caption="Components" pickable />
                </Panel>
            </Plane>
            <Cursor x={297} y={428} />
        </Scene>
    );
}
