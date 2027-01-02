"use client";

import { useEffect, useState, type JSX } from "react";
import { PhoneIcon, VideoIcon } from "lucide-react";
import { formatBytes } from "@sgx4u/number";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { AttachmentModule } from "@/components/ui/attachment-module";
import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import {
    Chat,
    ChatFooter,
    ChatHeader,
    ChatMessages,
} from "@/components/ui/chat";
import {
    ConversationMarker,
    ConversationMarkerContent,
} from "@/components/ui/conversation-marker";
import { Image } from "@/components/ui/image";
import { Loader } from "@/components/ui/loader";
import {
    Message,
    MessageAvatar,
    MessageBody,
    MessageContent,
    MessageFooter,
    MessageName,
} from "@/components/ui/message";
import { PromptInputModule } from "@/components/ui/prompt-input";

/** What one person wrote in a row. */
type GroupType = {
    /** Who wrote it, or nobody for the reader. */
    readonly name?: string;
    readonly src?: string | undefined;
    readonly time: string;
    readonly texts: readonly string[];
    /** A picture sent with it. */
    readonly picture?: { readonly src: string; readonly alt: string };
    /** The files sent with it. */
    readonly files?: readonly File[];
    readonly reaction?: string;
};

const BUILDER = {
    name: "Page Builder",
    src: `${URLS.IMAGE_URLS.NATURE}/73.webp`,
};
const WRITER = {
    name: "Docs Writer",
    src: `${URLS.IMAGE_URLS.NATURE}/91.webp`,
};

const GROUPS: readonly GroupType[] = [
    {
        ...BUILDER,
        time: "9:41 AM",
        texts: [
            "Morning! The new home page is ready.",
            "This is the picture for the top of it:",
        ],
        picture: {
            src: `${URLS.IMAGE_URLS.NATURE}/146.webp`,
            alt: "The low sun behind a tree with thorns",
        },
    },
    {
        time: "9:44 AM",
        texts: ["Love it. The colors fit the theme."],
        reaction: "🎉 2",
    },
    {
        ...WRITER,
        time: "9:46 AM",
        texts: ["Same here. Can we test it by keyboard before Friday?"],
    },
];

export function ChatTeamDemo(): JSX.Element {
    const [groups, setGroups] = useState(GROUPS);
    const [isTyping, setIsTyping] = useState(true);

    useEffect(() => {
        if (!isTyping || groups === GROUPS) return undefined;

        const timer = setTimeout(() => {
            setIsTyping(false);
            setGroups([
                ...groups,
                {
                    ...BUILDER,
                    time: "Now",
                    texts: ["Sounds good, I will take care of it."],
                },
            ]);
        }, 1800);

        return () => {
            clearTimeout(timer);
        };
    }, [groups, isTyping]);

    return (
        <Chat
            label="Home page"
            className="h-186 w-full max-w-md overflow-hidden rounded-xl border bg-background shadow-sm"
        >
            <ChatHeader>
                <div className="flex min-w-0 items-center gap-2">
                    <div className="flex -space-x-2">
                        {[BUILDER, WRITER].map(({ name, src }) => (
                            <AvatarModule
                                key={name}
                                name={name}
                                src={src}
                                size="sm"
                                className="ring-2 ring-background"
                            />
                        ))}
                    </div>
                    <div className="min-w-0">
                        <div className="truncate">Home page</div>
                        <div className="flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
                            <span
                                className="size-1.5 rounded-full bg-success"
                                aria-hidden="true"
                            />
                            2 online
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="ghost" size="icon-sm" aria-label="Call">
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
                <div className="mt-auto flex flex-col gap-4">
                    <ConversationMarker variant="divider" className="text-xs">
                        <ConversationMarkerContent>
                            Today
                        </ConversationMarkerContent>
                    </ConversationMarker>
                    {groups.map((group, index) => {
                        const {
                            name,
                            src,
                            time,
                            texts,
                            picture,
                            files = [],
                            reaction,
                        } = group;
                        const isOwn = name === undefined;

                        return (
                            <Message
                                key={index}
                                align={isOwn ? "end" : "start"}
                            >
                                {!isOwn && (
                                    <MessageAvatar>
                                        <AvatarModule
                                            name={name}
                                            src={src}
                                            size="sm"
                                        />
                                    </MessageAvatar>
                                )}
                                <MessageBody>
                                    {!isOwn && (
                                        <MessageName>
                                            {name}
                                            <span className="ms-2 font-normal text-muted-foreground">
                                                {time}
                                            </span>
                                        </MessageName>
                                    )}
                                    {texts.map((text) => (
                                        <MessageContent
                                            key={text}
                                            className={
                                                isOwn
                                                    ? undefined
                                                    : "bg-muted-accent"
                                            }
                                        >
                                            {text}
                                        </MessageContent>
                                    ))}
                                    {picture !== undefined && (
                                        <AspectRatio
                                            ratio="video"
                                            className="max-w-72 rounded-md"
                                        >
                                            <Image {...picture} />
                                        </AspectRatio>
                                    )}
                                    {files.map((file, at) => (
                                        <AttachmentModule
                                            key={at}
                                            title={file.name}
                                            description={formatBytes(file.size)}
                                            className="w-72 self-end"
                                        />
                                    ))}
                                    {isOwn && (
                                        <MessageFooter className="min-h-0 gap-2">
                                            {reaction !== undefined && (
                                                <span className="rounded-full border px-2 py-0.5 text-foreground">
                                                    {reaction}
                                                </span>
                                            )}
                                            {time}
                                        </MessageFooter>
                                    )}
                                </MessageBody>
                            </Message>
                        );
                    })}
                    {isTyping && (
                        <Message>
                            <MessageAvatar>
                                <AvatarModule {...BUILDER} size="sm" />
                            </MessageAvatar>
                            <MessageBody>
                                <MessageContent className="flex h-9 items-center bg-muted-accent">
                                    <Loader
                                        variant="dots"
                                        label="Page Builder is writing"
                                        className="size-5"
                                    />
                                </MessageContent>
                            </MessageBody>
                        </Message>
                    )}
                </div>
            </ChatMessages>
            <ChatFooter>
                <PromptInputModule
                    placeholder="Write to the team"
                    onSend={({ text, files }) => {
                        setGroups([
                            ...groups,
                            {
                                time: "Now",
                                texts: text.trim() === "" ? [] : [text],
                                files,
                            },
                        ]);
                        setIsTyping(true);
                    }}
                />
            </ChatFooter>
        </Chat>
    );
}
