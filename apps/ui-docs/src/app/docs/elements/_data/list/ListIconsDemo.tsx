import type { JSX } from "react";
import { CheckIcon, XIcon } from "lucide-react";

import { List, ListItem } from "@/components/ui/list";

const GROUPS = [
    {
        title: "Do",
        Icon: CheckIcon,
        color: "text-success-dark",
        items: [
            "Say what the button does",
            "Start with a verb, such as Save",
            "Keep it to one or two words",
        ],
    },
    {
        title: "Do not",
        Icon: XIcon,
        color: "text-danger-dark",
        items: [
            "Write only OK or Click here",
            "Use all capital letters",
            "Hide the words behind an icon",
        ],
    },
];

export function ListIconsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            {GROUPS.map(({ title, Icon, color, items }) => (
                <section
                    key={title}
                    className="space-y-3 rounded-xl bg-muted-accent p-6"
                >
                    <h3 className="text-lg leading-6 font-semibold">{title}</h3>
                    {/* The role keeps it a list in Safari, which has no markers. */}
                    <List role="list" className="list-none space-y-2 ps-0">
                        {items.map((item) => (
                            <ListItem key={item} className="flex gap-2 text-sm">
                                <Icon
                                    className={`mt-0.5 size-4 shrink-0 ${color}`}
                                    aria-hidden="true"
                                />
                                {item}
                            </ListItem>
                        ))}
                    </List>
                </section>
            ))}
        </div>
    );
}
