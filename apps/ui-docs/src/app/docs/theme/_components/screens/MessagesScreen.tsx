"use client";

import { type JSX, useState } from "react";
import { PhoneIcon, SearchIcon, VideoIcon } from "lucide-react";
import { cn } from "linen-ui";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Chat,
    ChatFooter,
    ChatHeader,
    ChatMessages,
} from "@/components/ui/chat";
import { ConversationMarkerModule } from "@/components/ui/conversation-marker-module";
import { Image } from "@/components/ui/image";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { MessageModule } from "@/components/ui/message-module";
import { PromptInputModule } from "@/components/ui/prompt-input";

const TALKS = [
    {
        name: "Page Builder",
        image: IMAGES.USER[3],
        text: "Sounds good, I will take care of it.",
        time: "9:52",
        unread: 0,
    },
    {
        name: "Theme Designer",
        image: IMAGES.USER[1],
        text: "The new colors are ready.",
        time: "9:20",
        unread: 2,
    },
    {
        name: "Docs Writer",
        image: IMAGES.USER[4],
        text: "Can you read the guide again?",
        time: "8:47",
        unread: 1,
    },
    {
        name: "Code Reviewer",
        image: undefined,
        text: "Approved. Nice work.",
        time: "Mon",
        unread: 0,
    },
];

/** Renders the talks of a team beside the one that is open. */
export function MessagesScreen(): JSX.Element {
    const [sent, setSent] = useState<ReadonlyArray<string>>([]);

    return (
        <div className="grid h-152 grid-cols-1 @2xl:grid-cols-[17rem_minmax(0,1fr)]">
            <div className="hidden flex-col gap-3 border-e p-3 @2xl:flex">
                <h3 className="px-1 text-sm font-semibold">Messages</h3>
                <InputGroup size="sm">
                    <InputGroupAddon>
                        <SearchIcon className="size-4" aria-hidden="true" />
                    </InputGroupAddon>
                    <InputGroupInput
                        name="theme-messages-search"
                        aria-label="Search the messages"
                        placeholder="Search"
                    />
                </InputGroup>
                <ul className="space-y-0.5">
                    {TALKS.map(({ name, image, text, time, unread }, index) => (
                        <li
                            key={name}
                            className={cn(
                                "flex items-center gap-2 rounded-lg p-2",
                                index === 0 && "bg-muted-light",
                            )}
                        >
                            <AvatarModule name={name} src={image} />
                            <div className="min-w-0 flex-1 text-sm">
                                <p className="flex justify-between gap-2">
                                    <span className="truncate font-medium">
                                        {name}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {time}
                                    </span>
                                </p>
                                <p className="flex items-center justify-between gap-2 text-muted-foreground">
                                    <span className="truncate">{text}</span>
                                    {unread > 0 && (
                                        <Badge size="sm">
                                            {unread}
                                            <span className="sr-only">
                                                {" "}
                                                unread
                                            </span>
                                        </Badge>
                                    )}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            <Chat label="Page Builder" className="min-h-0 min-w-0">
                <ChatHeader>
                    <div className="flex min-w-0 items-center gap-2">
                        <AvatarModule
                            name="Page Builder"
                            src={IMAGES.USER[3]}
                            size="sm"
                        />
                        <div className="min-w-0">
                            <div className="truncate">Page Builder</div>
                            <div className="flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
                                <span
                                    className="size-1.5 rounded-full bg-success"
                                    aria-hidden="true"
                                />
                                Online
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-1">
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Call"
                        >
                            <PhoneIcon aria-hidden="true" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Video call"
                        >
                            <VideoIcon aria-hidden="true" />
                        </Button>
                    </div>
                </ChatHeader>
                <ChatMessages>
                    <div className="mbs-auto flex flex-col gap-4">
                        <ConversationMarkerModule
                            variant="divider"
                            text="Today"
                        />
                        <MessageModule
                            name="Page Builder"
                            src={IMAGES.USER[3]}
                            variant="tinted"
                            text="The new home page is ready. This is the picture for the top of it."
                            footer="9:41 AM"
                        />
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/52.webp`}
                            alt="A green forest in the mist"
                            className="ms-10 aspect-video w-56 max-w-[70%] rounded-lg"
                        />
                        <MessageModule
                            align="end"
                            name="You"
                            src={IMAGES.USER[0]}
                            text="Love it. Can we test it by keyboard before Friday?"
                            footer="9:46 AM"
                        />
                        <MessageModule
                            name="Page Builder"
                            src={IMAGES.USER[3]}
                            variant="tinted"
                            text="Sounds good, I will take care of it."
                            footer="9:52 AM"
                        />
                        {sent.map((text, index) => (
                            <MessageModule
                                key={index}
                                align="end"
                                name="You"
                                src={IMAGES.USER[0]}
                                text={text}
                                footer="Now"
                            />
                        ))}
                    </div>
                </ChatMessages>
                <ChatFooter>
                    <PromptInputModule
                        placeholder="Write a message"
                        onSend={({ text }) => setSent([...sent, text])}
                    />
                </ChatFooter>
            </Chat>
        </div>
    );
}
