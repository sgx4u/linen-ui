"use client";

import { type JSX, useState } from "react";
import {
    BugIcon,
    CheckIcon,
    ChevronDownIcon,
    CodeXmlIcon,
    CopyIcon,
    FileTextIcon,
    XIcon,
} from "lucide-react";

import { cn } from "linen-ui";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Image } from "@/components/ui/image";

/** How long the check mark stays, in milliseconds. */
const DONE_TIME = 2000;

/** The chats that open with a question in their address. */
const CHATS = [
    {
        name: "ChatGPT",
        address: "https://chatgpt.com/?q=",
        icon: IMAGES.ICON.CHATGPT,
        // The icon is black, so a dark page inverts it.
        className: "dark:invert",
    },
    {
        name: "Claude",
        address: "https://claude.ai/new?q=",
        icon: IMAGES.ICON.CLAUDE,
        className: "",
    },
    // The Gemini app takes no question in its address, but Google AI Studio does.
    {
        name: "Gemini",
        address: "https://aistudio.google.com/prompts/new_chat?prompt=",
        icon: IMAGES.ICON.GEMINI,
        className: "",
    },
] as const;

/** What every link of the menu has: it opens in a new tab. */
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const;

/** A page that also is a Markdown file. */
export type TextPageType = {
    /** The address of the page, such as "/docs/elements/button". */
    path: string;
    /** What the page is about, for the question to an AI tool. */
    title: string;
    /** The address of the code of an element, which also gets a way to report. */
    source?: string;
};

/** Renders a button that copies the page, and a menu with what else can be done with it. */
export function PageMenu({ path, title, source }: TextPageType): JSX.Element {
    const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
    const address = `${path}.md`;

    const question = `Read ${URLS.BASE}${address} and help me with the ${title} of linen-ui.`;

    const copyPage = async (): Promise<void> => {
        const text = fetch(address).then(async (response) => {
            if (!response.ok)
                throw new Error(`The server answered ${response.status}.`);

            return new Blob([await response.text()], { type: "text/plain" });
        });
        try {
            // Safari copies only during the press, so it gets the text as a promise.
            await navigator.clipboard.write([
                new ClipboardItem({ "text/plain": text }),
            ]);
            setState("copied");
        } catch (error) {
            console.error("The page was not copied.", error);
            setState("failed");
        }
        setTimeout(() => setState("idle"), DONE_TIME);
    };
    const [label, Icon] = {
        idle: ["Copy page", CopyIcon] as const,
        copied: ["Copied", CheckIcon] as const,
        failed: ["Copy failed", XIcon] as const,
    }[state];

    return (
        <ButtonGroup label="Page actions">
            <Button
                variant="muted-light"
                size="sm"
                className="min-w-32"
                onClick={copyPage}
            >
                <Icon aria-hidden="true" />
                {label}
            </Button>
            <DropdownMenu>
                <DropdownMenuTrigger
                    variant="muted-light"
                    size="icon-sm"
                    aria-label="More page actions"
                >
                    <ChevronDownIcon aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem href={address} {...NEW_TAB}>
                        <FileTextIcon className="size-4" aria-hidden="true" />
                        View Markdown
                    </DropdownMenuItem>
                    {CHATS.map((chat) => (
                        <DropdownMenuItem
                            key={chat.name}
                            href={`${chat.address}${encodeURIComponent(question)}`}
                            {...NEW_TAB}
                        >
                            <Image
                                src={chat.icon}
                                alt=""
                                className={cn("size-4", chat.className)}
                            />
                            Ask {chat.name}
                        </DropdownMenuItem>
                    ))}
                    {source !== undefined && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem href={source} {...NEW_TAB}>
                                <CodeXmlIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                View source
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                href={URLS.PACKAGE_URLS.GITHUB_ISSUES_CHOOSE}
                                {...NEW_TAB}
                            >
                                <BugIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Report an issue
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </ButtonGroup>
    );
}
