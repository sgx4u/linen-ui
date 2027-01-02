import type { JSX } from "react";

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Text } from "@/components/ui/text";

export function CollapsibleDisabledDemo(): JSX.Element {
    return (
        <Collapsible disabled className="max-w-md">
            <CollapsibleTrigger variant="outline">
                Release notes of the next version
            </CollapsibleTrigger>
            <CollapsibleContent>
                <Text variant="small">They come with the release.</Text>
            </CollapsibleContent>
        </Collapsible>
    );
}
