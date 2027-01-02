"use client";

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
import { useState, type JSX } from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
    SelectionArea,
    SelectionAreaItem,
} from "@/components/ui/selection-area";

const ELEMENTS = [
    { id: "button", name: "Button", icon: SquareMousePointerIcon },
    { id: "card", name: "Card", icon: CreditCardIcon },
    { id: "dialog", name: "Dialog", icon: AppWindowIcon },
    { id: "input", name: "Input", icon: TextCursorInputIcon },
    { id: "select", name: "Select", icon: ChevronsUpDownIcon },
    { id: "switch", name: "Switch", icon: ToggleRightIcon },
    { id: "tabs", name: "Tabs", icon: PanelTopIcon },
    { id: "toast", name: "Toast", icon: BellIcon },
];

export function SelectionAreaDefaultDemo(): JSX.Element {
    const [picked, setPicked] = useState<ReadonlyArray<string>>([
        "card",
        "dialog",
    ]);

    return (
        <div className="flex w-full max-w-xl flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium tabular-nums" role="status">
                    {picked.length} of {ELEMENTS.length} selected
                </p>
                <Button
                    size="sm"
                    variant="ghost"
                    disabled={picked.length === 0}
                    focusableWhenDisabled
                    onClick={() => setPicked([])}
                >
                    Clear
                </Button>
            </div>

            <SelectionArea
                label="Components"
                className="grid grid-cols-2 gap-4 p-6 tablet:grid-cols-4"
                picked={picked}
                onPickedChange={setPicked}
            >
                {ELEMENTS.map(({ id, name, icon: ElementIcon }) => (
                    <SelectionAreaItem
                        key={id}
                        id={id}
                        className="group relative flex cursor-pointer flex-col items-center gap-1.5 pt-7 pb-4 transition-colors hover:bg-muted-accent motion-reduce:transition-none"
                    >
                        <span
                            className="absolute inset-e-2 top-2 flex size-4 items-center justify-center rounded-full border text-transparent transition-colors group-aria-selected:border-primary group-aria-selected:bg-primary group-aria-selected:text-primary-foreground motion-reduce:transition-none"
                            aria-hidden="true"
                        >
                            <Icon name="check" className="size-3" />
                        </span>
                        <ElementIcon
                            className="size-6 text-muted-foreground transition-colors group-aria-selected:text-foreground motion-reduce:transition-none"
                            aria-hidden="true"
                        />
                        {name}
                    </SelectionAreaItem>
                ))}
            </SelectionArea>

            <p className="text-sm text-muted-foreground">
                Click tiles to pick them, or drag from an empty spot across
                several. Hold Shift while you drag to add more.
            </p>
        </div>
    );
}
