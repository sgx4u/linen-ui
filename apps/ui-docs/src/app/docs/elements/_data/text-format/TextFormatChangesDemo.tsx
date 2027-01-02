"use client";

import { type JSX, useState } from "react";

import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { TextFormat } from "@/components/ui/text-format";

const parts = [
    { words: "The button " },
    { type: "delete", words: "can be made to change" },
    { type: "insert", words: "changes" },
    { words: " its color when you " },
    { type: "delete", words: "move the mouse over" },
    { type: "insert", words: "hover" },
    { words: " it. It works with the keyboard " },
    { type: "insert", words: "and on touch screens" },
    { words: " too." },
] as const;

const styles = {
    delete: "mx-0.5 rounded-md bg-danger-accent text-danger-dark",
    insert: "mx-0.5 rounded-md bg-success-accent text-success-dark",
};

export function TextFormatChangesDemo(): JSX.Element {
    const [shown, setShown] = useState(true);

    return (
        <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl border p-6">
            <Switch
                label="Show changes"
                checked={shown}
                onCheckedChange={setShown}
            />
            <Text className="min-h-24 text-sm">
                {parts.map((part) => {
                    if (!("type" in part)) return part.words;
                    if (shown) {
                        return (
                            <TextFormat
                                key={part.words}
                                as={part.type}
                                className={styles[part.type]}
                            >
                                {part.words}
                            </TextFormat>
                        );
                    }

                    return part.type === "insert" && part.words;
                })}
            </Text>
        </div>
    );
}
