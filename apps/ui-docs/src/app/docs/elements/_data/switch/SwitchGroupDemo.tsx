"use client";

import { type JSX, useState } from "react";

import { Switch } from "@/components/ui/switch";

const topics = ["New components", "Theme changes", "Fixed bugs"];

export function SwitchGroupDemo(): JSX.Element {
    const [allowed, setAllowed] = useState(true);
    const [picked, setPicked] = useState(topics.slice(0, 2));

    return (
        <fieldset className="w-full max-w-sm rounded-xl border">
            <legend className="sr-only">Release news</legend>
            <div className="flex items-center justify-between gap-2 border-b p-6">
                <div className="text-sm">
                    <p className="font-semibold">Release news</p>
                    <p className="text-muted-foreground" aria-live="polite">
                        {allowed
                            ? `${picked.length} of ${topics.length} topics on`
                            : "All topics are off"}
                    </p>
                </div>
                <Switch
                    aria-label="Release news"
                    checked={allowed}
                    onCheckedChange={setAllowed}
                />
            </div>
            <div className="flex flex-col items-start gap-4 p-6">
                {topics.map((topic) => (
                    <Switch
                        key={topic}
                        size="sm"
                        label={topic}
                        disabled={!allowed}
                        checked={allowed && picked.includes(topic)}
                        onCheckedChange={(checked) =>
                            setPicked(
                                checked
                                    ? [...picked, topic]
                                    : picked.filter((one) => one !== topic),
                            )
                        }
                    />
                ))}
            </div>
        </fieldset>
    );
}
