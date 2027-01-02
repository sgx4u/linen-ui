"use client";

import { type JSX, useState } from "react";
import { HeartIcon, LockIcon, LockOpenIcon, ShareIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FocusTrap } from "@/components/ui/focus-trap";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

export function FocusTrapDefaultDemo(): JSX.Element {
    const [isActive, setIsActive] = useState(false);
    const [title, setTitle] = useState("Calm lake");
    const [focused, setFocused] = useState("");
    const StateIcon = isActive ? LockIcon : LockOpenIcon;

    return (
        <div
            className="flex w-full max-w-3xl flex-col gap-6"
            onFocus={({ target }) =>
                setFocused(
                    target.closest("[data-name]")?.getAttribute("data-name") ??
                        "",
                )
            }
        >
            <div className="grid grid-cols-1 items-center gap-6 tablet:grid-cols-2">
                {/* The page, which Tab leaves out while the trap is active. */}
                <div
                    className={cn(
                        "space-y-3 transition-opacity",
                        isActive && "opacity-40",
                    )}
                >
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/45.webp`}
                        alt="Pier to a calm lake"
                        className="h-44 w-full rounded-xl object-cover"
                        loading="eager"
                    />
                    <div className="flex items-center gap-2">
                        <p className="flex-1 truncate text-sm font-semibold">
                            {title}
                        </p>
                        <span data-name="Like, on the page">
                            <Button
                                size="icon-sm"
                                variant="outline"
                                aria-label="Like"
                            >
                                <HeartIcon aria-hidden="true" />
                            </Button>
                        </span>
                        <span data-name="Share, on the page">
                            <Button
                                size="icon-sm"
                                variant="outline"
                                aria-label="Share"
                            >
                                <ShareIcon aria-hidden="true" />
                            </Button>
                        </span>
                    </div>
                </div>
                <FocusTrap
                    active={isActive}
                    role="group"
                    aria-label="Edit the picture"
                    className={cn(
                        "flex flex-col gap-4 rounded-xl border p-6 transition-colors",
                        isActive && "border-primary",
                    )}
                    onKeyDown={(event) => {
                        if (event.key === "Escape") setIsActive(false);
                    }}
                >
                    <div data-name="Keep focus here, in the panel">
                        <Switch
                            label="Keep focus here"
                            checked={isActive}
                            onCheckedChange={setIsActive}
                        />
                    </div>
                    <div data-name="Title, in the panel">
                        <Input
                            label="Title"
                            name="picture-title"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                        />
                    </div>
                    <div data-name="Clear, in the panel">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setTitle("")}
                        >
                            Clear the title
                        </Button>
                    </div>
                </FocusTrap>
            </div>
            <p
                role="status"
                className="flex items-center gap-1.5 rounded-xl bg-muted-accent p-3 text-sm"
            >
                <StateIcon className="size-4 shrink-0" aria-hidden="true" />
                <span>
                    {isActive
                        ? "Tab stays in the panel. Escape lets it go."
                        : "Turn on the switch, then press Tab a few times."}{" "}
                    {focused !== "" && (
                        <span className="text-muted-foreground">
                            Focus: {focused}.
                        </span>
                    )}
                </span>
            </p>
        </div>
    );
}
