"use client";

import { type JSX, useState } from "react";
import { BookmarkIcon, ClockIcon, HeartIcon } from "lucide-react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import { ActionDialModule } from "@/components/ui/action-dial-module";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Image } from "@/components/ui/image";

const lists = [
    { name: "Favorites", icon: HeartIcon },
    { name: "Read later", icon: ClockIcon },
    { name: "Bookmarks", icon: BookmarkIcon },
] as const;

export function ActionDialModuleDemo(): JSX.Element {
    const [saved, setSaved] = useState<readonly string[]>([]);

    return (
        // The transform keeps the button in this box. Without it, the button
        // stays at an edge of the window.
        <Card className="relative w-full max-w-sm transform-gpu">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/130.webp`}
                alt="Snow on the mountains"
                className="h-52 w-full rounded-md"
            />
            <CardTitle>Styling guide</CardTitle>
            <CardDescription aria-live="polite">
                {saved.length === 0
                    ? "Not in any of your lists yet."
                    : `Saved in ${saved.join(", ")}.`}
            </CardDescription>

            <ActionDialModule
                label="Save the guide"
                direction="down"
                offset={36}
                position="top-end"
                triggerProps={{ variant: "secondary" }}
                items={lists.map(({ name, icon: Icon }) => {
                    const isSaved = saved.includes(name);

                    return {
                        label: name,
                        "aria-pressed": isSaved,
                        closeOnSelect: false,
                        onClick: () =>
                            setSaved(
                                isSaved
                                    ? saved.filter((one) => one !== name)
                                    : [...saved, name],
                            ),
                        content: (
                            <Icon
                                className={cn(
                                    "size-4",
                                    isSaved &&
                                        "fill-current text-secondary-dark",
                                )}
                                aria-hidden="true"
                            />
                        ),
                    };
                })}
            />
        </Card>
    );
}
