import type { JSX } from "react";

import { List, ListItem } from "@/components/ui/list";

export function ListDefaultDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-8 mobile:grid-cols-2">
            <section className="space-y-3">
                <h3 className="text-lg leading-6 font-semibold">
                    What you need
                </h3>
                <List className="space-y-2">
                    <ListItem>A project with React 19</ListItem>
                    <ListItem>Tailwind CSS 4</ListItem>
                    <ListItem>A folder for the components</ListItem>
                </List>
            </section>
            <section className="space-y-3">
                <h3 className="text-lg leading-6 font-semibold">
                    How to start
                </h3>
                <List as="ol" className="space-y-2 ps-6">
                    <ListItem>Set up your project</ListItem>
                    <ListItem>Add your first component</ListItem>
                    <ListItem>Change it as you like</ListItem>
                </List>
            </section>
        </div>
    );
}
