import type { JSX } from "react";

import {
    DescriptionList,
    DescriptionListDetails,
    DescriptionListItem,
    DescriptionListTerm,
} from "@/components/ui/description-list";

const SITE = [
    ["Project", "Linen UI docs"],
    ["Branch", "develop"],
    ["Environment", "Preview"],
    ["Package manager", "pnpm"],
    ["Build command", "pnpm build"],
    ["Output folder", ".next"],
] as const;

export function DescriptionListColumnsDemo(): JSX.Element {
    return (
        <DescriptionList columns={3} className="max-w-2xl">
            {SITE.map(([term, details]) => (
                <DescriptionListItem key={term}>
                    <DescriptionListTerm>{term}</DescriptionListTerm>
                    <DescriptionListDetails>{details}</DescriptionListDetails>
                </DescriptionListItem>
            ))}
        </DescriptionList>
    );
}
