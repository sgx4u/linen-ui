import type { JSX } from "react";
import {
    CheckIcon,
    MicIcon,
    PencilIcon,
    PlusIcon,
    ShareIcon,
    TrashIcon,
} from "lucide-react";

import {
    FloatingActionButton,
    type FloatingActionButtonPropsType,
} from "@/components/ui/floating-action-button";

const BUTTONS = [
    { variant: "primary", label: "Add", icon: PlusIcon },
    { variant: "secondary", label: "Share", icon: ShareIcon },
    { variant: "success", label: "Approve", icon: CheckIcon },
    { variant: "warn", label: "Record", icon: MicIcon },
    { variant: "danger", label: "Delete", icon: TrashIcon },
    { variant: "muted", label: "Edit", icon: PencilIcon },
] satisfies {
    variant: FloatingActionButtonPropsType["variant"];
    label: string;
    icon: typeof PlusIcon;
}[];

export function FloatingActionButtonVariantsDemo(): JSX.Element {
    return (
        <ul className="grid grid-cols-3 gap-4 mobile:grid-cols-6">
            {BUTTONS.map(({ variant, label, icon: Icon }) => (
                <li
                    key={variant}
                    className="flex flex-col items-center gap-1.5 text-sm"
                >
                    {/* Here the button stands in a row, not at an edge. */}
                    <FloatingActionButton
                        variant={variant}
                        aria-label={label}
                        rootProps={{ className: "static" }}
                    >
                        <Icon className="size-6" aria-hidden="true" />
                    </FloatingActionButton>
                    {variant}
                </li>
            ))}
        </ul>
    );
}
