import type { JSX } from "react";

import { List, ListItem } from "@/components/ui/list";

const CHAPTERS = [
    {
        title: "Get started",
        pages: ["Introduction", "Installation", "Configuration"],
    },
    { title: "Make it yours", pages: ["Styling", "Colors", "Dark theme"] },
    { title: "Work together", pages: ["Contributing", "Releases"] },
];

export function ListNestedDemo(): JSX.Element {
    return (
        <List as="ol" className="w-full max-w-sm space-y-4 ps-6">
            {CHAPTERS.map(({ title, pages }) => (
                <ListItem key={title} className="font-medium">
                    {title}
                    <List className="mt-2 space-y-2 font-normal">
                        {pages.map((page) => (
                            <ListItem key={page} color="muted">
                                {page}
                            </ListItem>
                        ))}
                    </List>
                </ListItem>
            ))}
        </List>
    );
}
