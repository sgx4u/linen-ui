import type { JSX } from "react";
import { BotIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Message, MessageBody, MessageContent } from "@/components/ui/message";
import { PromptInputModule } from "@/components/ui/prompt-input";

import { Cursor, FLOAT_SHADOW, nature, Panel, Plane, Scene } from "../frame";

export const actions = [
    { type: "fill", target: "textarea", value: "Now one for the night" },
] as const;

export default function ChatScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={1} pattern="dots">
            <Plane x={865} y={85} scale={2.3} rotate={2}>
                <div className="flex items-center gap-2">
                    <Message align="end">
                        <MessageBody>
                            <MessageContent className={FLOAT_SHADOW}>
                                Find a cover for the docs
                            </MessageContent>
                        </MessageBody>
                    </Message>
                    <Avatar label="Docs Writer">
                        <AvatarImage src={nature(36)} alt="" />
                        <AvatarFallback>DW</AvatarFallback>
                    </Avatar>
                </div>
            </Plane>
            <Plane x={385} y={312} scale={1.9} rotate={-3}>
                <div className="flex items-end gap-2">
                    <Avatar label="Agent">
                        <AvatarFallback colors={["bg-secondary"]}>
                            <BotIcon />
                        </AvatarFallback>
                    </Avatar>
                    <Panel className="w-70 p-2 text-sm">
                        <img
                            src={nature(81)}
                            alt=""
                            className="h-32 w-full rounded-lg object-cover"
                        />
                        <p className="px-1 pt-2 pb-1">
                            A calm lake, in your colors.
                        </p>
                    </Panel>
                </div>
            </Plane>
            <Plane x={740} y={570} width={400} scale={2}>
                <div className={`rounded-xl bg-background ${FLOAT_SHADOW}`}>
                    <PromptInputModule placeholder="Ask anything" />
                </div>
            </Plane>
            <Cursor x={1102} y={615} size={64} />
        </Scene>
    );
}
