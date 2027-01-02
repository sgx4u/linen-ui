"use client";

import { type JSX, useState } from "react";
import { CopyIcon, HeartIcon, HeartOffIcon } from "lucide-react";

import { ContextMenuModule } from "@/components/ui/context-menu-module";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { toasts } from "@/components/ui/toast";

const MESSAGE = "The new Color Picker page is ready. Can you take a look?";

export function ContextMenuModuleDemo(): JSX.Element {
    const [isLiked, setIsLiked] = useState(false);

    return (
        <ContextMenuModule
            label="Message actions"
            triggerProps={{
                tabIndex: 0,
                role: "group",
                "aria-label": "Message",
                className: "relative max-w-xs rounded-md bg-muted-light px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            }}
            items={
                <>
                    <DropdownMenuItem onSelect={() => setIsLiked(!isLiked)}>
                        {isLiked ? (
                            <HeartOffIcon className="size-4" />
                        ) : (
                            <HeartIcon className="size-4" />
                        )}
                        {isLiked ? "Remove the like" : "Like"}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => {
                            void navigator.clipboard
                                .writeText(MESSAGE)
                                .then(() => {
                                    toasts.add({
                                        title: "Message copied",
                                        status: "success",
                                    });
                                });
                        }}
                    >
                        <CopyIcon className="size-4" />
                        Copy the text
                    </DropdownMenuItem>
                </>
            }
        >
            {MESSAGE}
            {isLiked && (
                <span className="absolute end-3 -bottom-3 rounded-full border bg-background p-1">
                    <HeartIcon
                        aria-label="Liked"
                        className="size-3.5 fill-current text-danger-dark"
                    />
                </span>
            )}
        </ContextMenuModule>
    );
}
