"use client";

import { type JSX, useState } from "react";

import { Highlight } from "@/components/ui/highlight";
import { Image } from "@/components/ui/image";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { URLS } from "@/constants/url.constant";

const PARAGRAPHS = [
    "A good page starts with one clear action. Give that button the strong color, and keep the other buttons quiet.",
    "Then look at the space around it. Even space between the parts helps more than another color or another line.",
    "Last, put the mouse away. Reach every button with the keyboard, and check that you always see where the focus is.",
];

const TOPICS = ["button", "space", "color", "keyboard"];

export function HighlightArticleDemo(): JSX.Element {
    const [topic, setTopic] = useState("button");

    return (
        <div className="w-full max-w-xl overflow-hidden rounded-xl border">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/143.webp`}
                alt="White and pink petals"
                className="h-40 w-full object-cover"
            />
            <article className="space-y-3 p-6">
                <p className="text-lg leading-6 font-semibold">
                    A calm first page
                </p>
                <ToggleGroup
                    label="Mark a topic"
                    size="sm"
                    value={[topic]}
                    onValueChange={([next]) => setTopic(next ?? "")}
                >
                    {TOPICS.map((name) => (
                        <ToggleGroupItem key={name} value={name}>
                            {name}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                {PARAGRAPHS.map((text) => (
                    <p key={text} className="text-sm">
                        <Highlight text={text} query={topic} variant="marker" />
                    </p>
                ))}
            </article>
        </div>
    );
}
