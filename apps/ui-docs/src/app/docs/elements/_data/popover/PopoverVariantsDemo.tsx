import type { JSX } from "react";

import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverTitle,
    PopoverTrigger,
    type PopoverContentPropsType,
} from "@/components/ui/popover";

const LOOKS: readonly {
    label: string;
    text: string;
    look: Pick<PopoverContentPropsType, "shadow" | "border">;
}[] = [
    {
        label: "No shadow",
        text: "Flat, with only its border.",
        look: { shadow: "none" },
    },
    {
        label: "Small shadow",
        text: "Close to the page.",
        look: { shadow: "sm" },
    },
    {
        label: "Medium shadow",
        text: "A little above the page.",
        look: { shadow: "md" },
    },
    {
        label: "Large shadow",
        text: "The default, well above the page.",
        look: { shadow: "lg" },
    },
    {
        label: "No border",
        text: "Only the shadow sets it apart.",
        look: { border: "none" },
    },
    {
        label: "Double border",
        text: "Two lines around it.",
        look: { border: "double" },
    },
];

export function PopoverVariantsDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-2 gap-2 mobile:grid-cols-3">
            {LOOKS.map(({ label, text, look }) => (
                <Popover key={label}>
                    <PopoverTrigger variant="outline" className="px-3">
                        {label}
                    </PopoverTrigger>
                    <PopoverContent {...look} className="w-56">
                        <PopoverTitle>{label}</PopoverTitle>
                        <PopoverDescription>{text}</PopoverDescription>
                    </PopoverContent>
                </Popover>
            ))}
        </div>
    );
}
