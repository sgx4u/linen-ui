import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Image } from "@/components/ui/image";
import { Text } from "@/components/ui/text";

export function CollapsibleDefaultDemo(): JSX.Element {
    return (
        <Collapsible defaultOpen className="max-w-md">
            <CollapsibleTrigger>What is Linen UI?</CollapsibleTrigger>
            <CollapsibleContent className="flex flex-col gap-3">
                <Text variant="small">
                    A copy-source UI kit you can install into your own codebase
                    and fully customize.
                </Text>
                <AspectRatio ratio="wide" className="rounded-xl">
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/109.webp`}
                        alt="Golden lantern"
                        loading="eager"
                    />
                </AspectRatio>
            </CollapsibleContent>
        </Collapsible>
    );
}
