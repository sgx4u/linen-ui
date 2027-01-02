import { Fragment, type JSX } from "react";

import type { AccessibilityType } from "../../_data/accessibility.data";

import { List, ListItem } from "@/components/ui/list";
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { FramedTable } from "@/app/docs/_components/FramedTable";

/** The keys that are shown as a sign or in fewer letters. */
const KEY_SIGNS: Record<string, string | undefined> = {
    ArrowDown: "↓",
    ArrowLeft: "←",
    ArrowRight: "→",
    ArrowUp: "↑",
    Escape: "Esc",
    Mod: "Ctrl / ⌘",
    PageDown: "Page Down",
    PageUp: "Page Up",
};

/** The names a screen reader says for the signs. */
const KEY_NAMES: Record<string, string | undefined> = {
    ArrowDown: "Down arrow",
    ArrowLeft: "Left arrow",
    ArrowRight: "Right arrow",
    ArrowUp: "Up arrow",
    Mod: "Control or Command",
};

/** Renders the keys of one press, such as Shift and Tab. */
function Keys({ press }: { press: string }): JSX.Element {
    return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
            {press.split("+").map((key, index) => (
                <Fragment key={key}>
                    {index > 0 && "+"}
                    <kbd className="relative inline-flex min-w-6 justify-center rounded border bg-muted-light px-1.5 font-sans text-xs leading-5 font-medium">
                        {KEY_NAMES[key] === undefined ? (
                            (KEY_SIGNS[key] ?? key)
                        ) : (
                            <>
                                <span aria-hidden="true">{KEY_SIGNS[key]}</span>
                                <span className="sr-only">
                                    {KEY_NAMES[key]}
                                </span>
                            </>
                        )}
                    </kbd>
                </Fragment>
            ))}
        </span>
    );
}

/** Renders the keys of an element, and what a developer has to know. */
export function Accessibility({ keys, notes }: AccessibilityType): JSX.Element {
    return (
        <>
            {keys.length > 0 && (
                <FramedTable aria-label="Keyboard">
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[35%]">Key</TableHead>
                            <TableHead>What it does</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {keys.map((row) => (
                            <TableRow key={row.keys.join(" ") + row.does}>
                                <TableCell>
                                    <span className="flex flex-wrap gap-2">
                                        {row.keys.map((press) => (
                                            <Keys key={press} press={press} />
                                        ))}
                                    </span>
                                </TableCell>
                                <TableCell>{row.does}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </FramedTable>
            )}
            {notes.length > 0 && (
                <List className="ms-4 mbs-3 space-y-2">
                    {notes.map((note) => (
                        <ListItem key={note}>{note}</ListItem>
                    ))}
                </List>
            )}
        </>
    );
}
