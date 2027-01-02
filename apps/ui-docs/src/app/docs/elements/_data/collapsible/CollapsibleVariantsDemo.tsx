import type { JSX } from "react";

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Text } from "@/components/ui/text";

const items = [
    {
        variant: "outline",
        title: "Outline",
        text: "A border around the title. It suits a page with a lot of text.",
    },
    {
        variant: "primary-light",
        title: "Primary light",
        text: "A light fill. It keeps the title easy to find.",
    },
    {
        variant: "secondary",
        title: "Secondary",
        text: "A strong color, for the one thing people should open.",
    },
] as const;

export function CollapsibleVariantsDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-md flex-col gap-4">
            {items.map(({ variant, title, text }) => (
                <Collapsible key={variant}>
                    <CollapsibleTrigger variant={variant}>
                        {title}
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <Text variant="small">{text}</Text>
                    </CollapsibleContent>
                </Collapsible>
            ))}
        </div>
    );
}
