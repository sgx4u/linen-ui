"use client";

import { type JSX, useState } from "react";

import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { URLS } from "@/constants/url.constant";

export function InputInPlaceDemo(): JSX.Element {
    const [title, setTitle] = useState("Morning by the lake");
    const [saved, setSaved] = useState(title);

    return (
        <div className="w-full max-w-md space-y-3">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/81.webp`}
                alt=""
                className="aspect-video w-full rounded-xl"
            />
            <div>
                <Input
                    name="input-title"
                    aria-label="Title of the page"
                    aria-describedby="input-title-text"
                    variant="ghost"
                    size="lg"
                    value={title}
                    className="-ms-3 w-[calc(100%+1.5rem)] px-3 text-lg font-semibold hover:bg-muted-accent"
                    onChange={(event) => setTitle(event.target.value)}
                    onBlur={() => {
                        const next = title.trim() === "" ? saved : title.trim();
                        setTitle(next);
                        setSaved(next);
                    }}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") event.currentTarget.blur();
                    }}
                />
                <p
                    id="input-title-text"
                    className="text-sm text-muted-foreground"
                >
                    {title === saved
                        ? "Press the title to change it."
                        : "Press Enter to keep the new title."}
                </p>
            </div>
        </div>
    );
}
