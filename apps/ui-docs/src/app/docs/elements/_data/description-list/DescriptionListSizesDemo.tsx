import type { JSX } from "react";

import {
    DescriptionList,
    DescriptionListDetails,
    DescriptionListItem,
    DescriptionListTerm,
} from "@/components/ui/description-list";

export function DescriptionListSizesDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-lg flex-col gap-6">
            {(["sm", "md", "lg"] as const).map((size) => (
                <DescriptionList key={size} size={size} columns={2}>
                    <DescriptionListItem>
                        <DescriptionListTerm>Component</DescriptionListTerm>
                        <DescriptionListDetails>Button</DescriptionListDetails>
                    </DescriptionListItem>
                    <DescriptionListItem>
                        <DescriptionListTerm>Size</DescriptionListTerm>
                        <DescriptionListDetails>{size}</DescriptionListDetails>
                    </DescriptionListItem>
                </DescriptionList>
            ))}
        </div>
    );
}
