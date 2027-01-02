import type { JSX } from "react";

import { List, ListItem } from "@/components/ui/list";

export function ListColorsDemo(): JSX.Element {
    return (
        <section className="w-full max-w-md space-y-3">
            <h3 className="text-lg leading-6 font-semibold">
                Check before you publish
            </h3>
            <List className="space-y-2">
                <ListItem color="success">Passed: every link works.</ListItem>
                <ListItem color="warn">
                    Warning: the summary is longer than two sentences.
                </ListItem>
                <ListItem color="danger">
                    Error: one picture has no description.
                </ListItem>
                <ListItem color="muted">
                    Skipped: the page has no code samples.
                </ListItem>
            </List>
        </section>
    );
}
