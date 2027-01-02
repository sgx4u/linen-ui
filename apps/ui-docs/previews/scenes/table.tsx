import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { Cursor, Panel, Plane, Scene } from "../frame";

const ROWS = [
    {
        name: "Button",
        owner: "Theme Designer",
        status: "Ready",
        look: "success-light",
    },
    {
        name: "Calendar",
        owner: "Docs Writer",
        status: "In review",
        look: "warn-light",
    },
    {
        name: "Dialog",
        owner: "Page Builder",
        status: "Ready",
        look: "success-light",
    },
    {
        name: "Gallery",
        owner: "Code Reviewer",
        status: "Blocked",
        look: "danger-light",
    },
    {
        name: "Sidebar",
        owner: "Docs Writer",
        status: "Draft",
        look: "muted-outline",
    },
    {
        name: "Tooltip",
        owner: "Theme Designer",
        status: "Ready",
        look: "success-light",
    },
] as const;

export default function TableScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={9} pattern="grid">
            <Plane
                x={680}
                y={430}
                width={540}
                scale={2.1}
                tiltY={-16}
                tiltX={6}
            >
                <Panel className="overflow-hidden p-0">
                    <Table density="spacious">
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12" />
                                <TableHead>Component</TableHead>
                                <TableHead>Owner</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {ROWS.map(
                                ({ name, owner, status, look }, index) => (
                                    <TableRow
                                        key={name}
                                        className={
                                            index === 1
                                                ? "bg-muted-accent"
                                                : undefined
                                        }
                                    >
                                        <TableCell>
                                            <Checkbox
                                                aria-label={name}
                                                defaultChecked={index === 1}
                                            />
                                        </TableCell>
                                        <TableCell className="text-base font-semibold">
                                            {name}
                                        </TableCell>
                                        <TableCell className="whitespace-nowrap">
                                            {owner}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={look}>
                                                {status}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ),
                            )}
                        </TableBody>
                    </Table>
                </Panel>
            </Plane>
            <Cursor x={262} y={360} />
        </Scene>
    );
}
