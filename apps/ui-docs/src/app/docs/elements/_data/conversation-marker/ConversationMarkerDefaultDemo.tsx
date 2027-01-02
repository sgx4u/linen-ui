import type { JSX } from "react";
import { FileSearchIcon, PaletteIcon, PencilIcon } from "lucide-react";

import {
    ConversationMarker,
    ConversationMarkerContent,
    ConversationMarkerIcon,
} from "@/components/ui/conversation-marker";
import { Message, MessageBody, MessageContent } from "@/components/ui/message";

const STEPS = [
    { Icon: FileSearchIcon, text: "Read globals.css" },
    { Icon: PaletteIcon, text: "Picked two greens and a gray" },
    { Icon: PencilIcon, text: "Changed the light and the dark theme" },
];

export function ConversationMarkerDefaultDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <ConversationMarker variant="divider">
                <ConversationMarkerContent>Today</ConversationMarkerContent>
            </ConversationMarker>
            <Message align="end">
                <MessageBody>
                    <MessageContent>
                        Give my page the colors of a forest.
                    </MessageContent>
                </MessageBody>
            </Message>
            <div className="flex flex-col gap-2">
                {STEPS.map(({ Icon, text }) => (
                    <ConversationMarker
                        key={text}
                        variant="plain"
                        className="text-muted-foreground"
                    >
                        <ConversationMarkerIcon>
                            <Icon />
                        </ConversationMarkerIcon>
                        <ConversationMarkerContent>
                            {text}
                        </ConversationMarkerContent>
                    </ConversationMarker>
                ))}
            </div>
            <Message>
                <MessageBody>
                    <MessageContent variant="ghost" className="py-0">
                        Done. Your buttons are moss green now, on a soft gray
                        page.
                    </MessageContent>
                </MessageBody>
            </Message>
            <ConversationMarker>
                <ConversationMarkerContent>
                    Theme Designer joined the chat
                </ConversationMarkerContent>
            </ConversationMarker>
        </div>
    );
}
