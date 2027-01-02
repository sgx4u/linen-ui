import type { JSX } from "react";
import {
    BlocksIcon,
    BugIcon,
    FileTextIcon,
    LifeBuoyIcon,
    MessageCircleIcon,
    PencilIcon,
} from "lucide-react";

import {
    ActionDial,
    ActionDialContent,
    ActionDialItem,
    ActionDialTrigger,
} from "@/components/ui/action-dial";
import { Text } from "@/components/ui/text";

const dials = [
    {
        title: "Create",
        variant: "primary",
        // With no icon of its own, the button shows a plus that turns.
        icon: undefined,
        actions: [
            { label: "New component", icon: BlocksIcon },
            { label: "New docs page", icon: FileTextIcon },
        ],
    },
    {
        title: "Edit",
        variant: "secondary",
        icon: PencilIcon,
        actions: [
            { label: "Edit the example", icon: BlocksIcon },
            { label: "Edit the text", icon: FileTextIcon },
        ],
    },
    {
        title: "Help",
        variant: "success",
        icon: LifeBuoyIcon,
        actions: [
            { label: "Ask a question", icon: MessageCircleIcon },
            { label: "Report a bug", icon: BugIcon },
        ],
    },
] as const;

export function ActionDialVariantsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-md grid-cols-3 gap-4 pbs-28">
            {dials.map(({ title, variant, icon: Icon, actions }) => (
                // The button stays at an edge of the window. This keeps it in
                // place.
                <div
                    key={title}
                    className="flex flex-col items-center gap-1.5 [&>div]:static"
                >
                    <ActionDial>
                        <ActionDialTrigger variant={variant} aria-label={title}>
                            {Icon && (
                                <Icon className="size-5" aria-hidden="true" />
                            )}
                        </ActionDialTrigger>
                        <ActionDialContent aria-label={title}>
                            {actions.map(({ label, icon: ActionIcon }) => (
                                <ActionDialItem
                                    key={label}
                                    label={label}
                                    variant={variant}
                                >
                                    <ActionIcon
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </ActionDialItem>
                            ))}
                        </ActionDialContent>
                    </ActionDial>
                    <Text variant="small">{title}</Text>
                </div>
            ))}
        </div>
    );
}
