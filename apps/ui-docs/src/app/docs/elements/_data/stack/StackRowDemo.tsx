import {
    AppWindowIcon,
    BellIcon,
    ChevronsUpDownIcon,
    CreditCardIcon,
    PanelTopIcon,
    SquareMousePointerIcon,
    TextCursorInputIcon,
    ToggleRightIcon,
} from "lucide-react";
import type { JSX } from "react";

import { Stack } from "@/components/ui/stack";

const ELEMENTS = [
    { name: "Button", icon: SquareMousePointerIcon },
    { name: "Card", icon: CreditCardIcon },
    { name: "Dialog", icon: AppWindowIcon },
    { name: "Input", icon: TextCursorInputIcon },
    { name: "Select", icon: ChevronsUpDownIcon },
    { name: "Switch", icon: ToggleRightIcon },
    { name: "Tabs", icon: PanelTopIcon },
    { name: "Toast", icon: BellIcon },
];

export function StackRowDemo(): JSX.Element {
    return (
        <Stack
            direction="row"
            gap="sm"
            justify="center"
            className="w-full max-w-md"
        >
            {ELEMENTS.map(({ name, icon: ElementIcon }) => (
                <span
                    key={name}
                    className="flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm"
                >
                    <ElementIcon
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                    />
                    {name}
                </span>
            ))}
        </Stack>
    );
}
