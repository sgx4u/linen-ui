import type { JSX } from "react";

import {
    DescriptionList,
    DescriptionListDetails,
    DescriptionListItem,
    DescriptionListTerm,
} from "@/components/ui/description-list";

const PAGE = [
    ["Title", "Getting started"],
    ["Owner", "Docs Writer"],
    ["Reviewer", "Code Reviewer"],
    [
        "Summary",
        "How to add the first component to an app and give it a theme.",
    ],
] as const;

export function DescriptionListHorizontalDemo(): JSX.Element {
    return (
        <DescriptionList orientation="horizontal" divided className="max-w-lg">
            {PAGE.map(([term, details]) => (
                <DescriptionListItem key={term}>
                    <DescriptionListTerm>{term}</DescriptionListTerm>
                    <DescriptionListDetails>{details}</DescriptionListDetails>
                </DescriptionListItem>
            ))}
        </DescriptionList>
    );
}
