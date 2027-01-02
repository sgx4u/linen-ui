import type { JSX } from "react";
import {
    FileTextIcon,
    type LucideIcon,
    PaletteIcon,
    SearchIcon,
    UserPlusIcon,
} from "lucide-react";

import {
    ConversationMarker,
    ConversationMarkerContent,
    ConversationMarkerIcon,
    type ConversationMarkerVariantType,
} from "@/components/ui/conversation-marker";

const MARKERS: Array<{
    variant: ConversationMarkerVariantType;
    text: string;
    Icon?: LucideIcon;
}> = [
    {
        variant: "note",
        text: "Docs Writer joined the chat",
        Icon: UserPlusIcon,
    },
    { variant: "divider", text: "Yesterday" },
    { variant: "row", text: "Theme changed to Slate", Icon: PaletteIcon },
    { variant: "plain", text: "Searched the docs", Icon: SearchIcon },
    { variant: "border", text: "Color Picker page", Icon: FileTextIcon },
];

export function ConversationMarkerVariantsDemo(): JSX.Element {
    return (
        <dl className="grid w-full max-w-lg grid-cols-[auto_1fr] items-center gap-x-6 gap-y-6">
            {MARKERS.map(({ variant, text, Icon }) => (
                <div key={variant} className="contents">
                    <dt className="font-mono text-xs text-muted-foreground">
                        {variant}
                    </dt>
                    <dd>
                        <ConversationMarker variant={variant}>
                            {Icon && (
                                <ConversationMarkerIcon>
                                    <Icon />
                                </ConversationMarkerIcon>
                            )}
                            <ConversationMarkerContent>
                                {text}
                            </ConversationMarkerContent>
                        </ConversationMarker>
                    </dd>
                </div>
            ))}
        </dl>
    );
}
