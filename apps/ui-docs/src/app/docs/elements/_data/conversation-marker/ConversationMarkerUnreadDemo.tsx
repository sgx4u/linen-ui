import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import {
    ConversationMarker,
    ConversationMarkerContent,
} from "@/components/ui/conversation-marker";
import {
    Message,
    MessageAvatar,
    MessageBody,
    MessageContent,
    MessageName,
} from "@/components/ui/message";

const WRITER = `${URLS.IMAGE_URLS.NATURE}/123.webp`;
const DESIGNER = `${URLS.IMAGE_URLS.NATURE}/3.webp`;

export function ConversationMarkerUnreadDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <Message>
                <MessageAvatar>
                    <AvatarModule name="Docs Writer" src={WRITER} size="sm" />
                </MessageAvatar>
                <MessageBody>
                    <MessageName>Docs Writer</MessageName>
                    <MessageContent>
                        The new examples are on the website.
                    </MessageContent>
                </MessageBody>
            </Message>
            <ConversationMarker
                variant="divider"
                className="font-medium text-danger-dark before:bg-danger after:bg-danger"
            >
                <ConversationMarkerContent>
                    1 new message
                </ConversationMarkerContent>
            </ConversationMarker>
            <Message>
                <MessageAvatar>
                    <AvatarModule
                        name="Theme Designer"
                        src={DESIGNER}
                        size="sm"
                    />
                </MessageAvatar>
                <MessageBody>
                    <MessageName>Theme Designer</MessageName>
                    <MessageContent>
                        They look great in dark mode too.
                    </MessageContent>
                </MessageBody>
            </Message>
        </div>
    );
}
