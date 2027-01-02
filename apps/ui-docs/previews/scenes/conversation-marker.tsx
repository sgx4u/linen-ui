import type { JSX } from "react";
import { CheckIcon, PaletteIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    ConversationMarker,
    ConversationMarkerContent,
    ConversationMarkerIcon,
} from "@/components/ui/conversation-marker";
import { Loader } from "@/components/ui/loader";
import { Message, MessageBody, MessageContent } from "@/components/ui/message";

import { Cursor, Panel, Plane, Scene } from "../frame";

export default function ConversationMarkerScene(): JSX.Element {
    return (
        <Scene tone={9} toneEnd={2} pattern="dots">
            <Plane x={600} y={338} width={384} scale={2}>
                <Panel className="flex flex-col gap-3 p-4">
                    <ConversationMarker variant="divider">
                        <ConversationMarkerContent>
                            Today
                        </ConversationMarkerContent>
                    </ConversationMarker>
                    <Message align="end">
                        <MessageBody>
                            <MessageContent>
                                Make my theme green.
                            </MessageContent>
                        </MessageBody>
                    </Message>
                    <div className="flex flex-col gap-2">
                        <ConversationMarker variant="plain">
                            <ConversationMarkerIcon>
                                <CheckIcon className="text-success-dark" />
                            </ConversationMarkerIcon>
                            <ConversationMarkerContent>
                                Read globals.css
                            </ConversationMarkerContent>
                        </ConversationMarker>
                        <ConversationMarker variant="plain">
                            <ConversationMarkerIcon>
                                <Loader className="size-4" />
                            </ConversationMarkerIcon>
                            <ConversationMarkerContent>
                                Changing the light theme
                            </ConversationMarkerContent>
                        </ConversationMarker>
                    </div>
                    <ConversationMarker variant="row">
                        <ConversationMarkerIcon>
                            <PaletteIcon />
                        </ConversationMarkerIcon>
                        <ConversationMarkerContent className="flex-1">
                            Theme changed to Forest
                        </ConversationMarkerContent>
                        <Button size="xs" variant="outline">
                            Undo
                        </Button>
                    </ConversationMarker>
                    <ConversationMarker>
                        <ConversationMarkerContent>
                            Theme Designer joined the chat
                        </ConversationMarkerContent>
                    </ConversationMarker>
                </Panel>
            </Plane>
            <Cursor x={925} y={482} />
        </Scene>
    );
}
