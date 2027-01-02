import type { JSX } from "react";

import { List, ListItem } from "@/components/ui/list";

export function ListMarkersDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-8 mobile:grid-cols-2">
            <section className="space-y-3">
                <h3 className="text-xs font-medium text-muted-foreground">
                    Colored
                </h3>
                <List className="space-y-2 marker:text-secondary-dark">
                    <ListItem>Button</ListItem>
                    <ListItem>Card</ListItem>
                    <ListItem>Dialog</ListItem>
                </List>
            </section>
            <section className="space-y-3">
                <h3 className="text-xs font-medium text-muted-foreground">
                    Squares
                </h3>
                <List className="list-[square] space-y-2">
                    <ListItem>Button</ListItem>
                    <ListItem>Card</ListItem>
                    <ListItem>Dialog</ListItem>
                </List>
            </section>
            <section className="space-y-3">
                <h3 className="text-xs font-medium text-muted-foreground">
                    Letters
                </h3>
                <List as="ol" className="list-[lower-alpha] space-y-2 ps-6">
                    <ListItem>Choose a theme</ListItem>
                    <ListItem>Change its colors</ListItem>
                    <ListItem>Check the dark theme</ListItem>
                </List>
            </section>
            <section className="space-y-3">
                <h3 className="text-xs font-medium text-muted-foreground">
                    Goes on at 4
                </h3>
                <List as="ol" start={4} className="space-y-2 ps-6">
                    <ListItem>Build the page</ListItem>
                    <ListItem>Test it on a phone</ListItem>
                    <ListItem>Publish it</ListItem>
                </List>
            </section>
        </div>
    );
}
