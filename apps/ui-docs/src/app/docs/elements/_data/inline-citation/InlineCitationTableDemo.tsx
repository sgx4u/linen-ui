import type { JSX } from "react";

import { InlineCitation } from "@/components/ui/inline-citation";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const KEYS = [
    {
        element: "Accordion",
        keys: "Enter and Space open a section",
        path: "accordion",
        guide: "Accordion Pattern",
    },
    {
        element: "Tabs",
        keys: "Arrows move between the tabs",
        path: "tabs",
        guide: "Tabs Pattern",
    },
    {
        element: "Dialog",
        keys: "Escape closes it",
        path: "dialog-modal",
        guide: "Dialog (Modal) Pattern",
    },
];

export function InlineCitationTableDemo(): JSX.Element {
    return (
        <div className="w-full max-w-lg">
            <Table aria-label="Keys of three elements">
                <TableHeader>
                    <TableRow>
                        <TableHead>Element</TableHead>
                        <TableHead>Keys</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {KEYS.map(({ element, keys, path, guide }) => (
                        <TableRow key={element}>
                            <TableCell className="font-medium">
                                {element}
                            </TableCell>
                            <TableCell className="whitespace-normal">
                                {keys}{" "}
                                <InlineCitation
                                    sources={[
                                        {
                                            url: `https://www.w3.org/WAI/ARIA/apg/patterns/${path}/`,
                                            title: guide,
                                            description: "The keys and the roles this element should have.",
                                        },
                                    ]}
                                />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
