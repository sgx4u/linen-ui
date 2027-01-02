"use client";

import { type JSX, type ReactNode, useState } from "react";
import {
    BoldIcon,
    HighlighterIcon,
    ItalicIcon,
    StrikethroughIcon,
    UnderlineIcon,
} from "lucide-react";

import { Text } from "@/components/ui/text";
import { TextFormat } from "@/components/ui/text-format";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const formats = [
    { value: "bold", label: "Bold", icon: BoldIcon },
    { value: "italic", label: "Italic", icon: ItalicIcon },
    { value: "underline", label: "Underline", icon: UnderlineIcon },
    { value: "strikethrough", label: "Strikethrough", icon: StrikethroughIcon },
    { value: "mark", label: "Highlight", icon: HighlighterIcon },
] as const;

export function TextFormatDefaultDemo(): JSX.Element {
    const [picked, setPicked] = useState<readonly string[]>(["bold", "mark"]);

    // Each format goes around the ones before it, so they add up.
    const words = formats
        .filter(({ value }) => picked.includes(value))
        .reduce<ReactNode>(
            (inside, { value }) => <TextFormat as={value}>{inside}</TextFormat>,
            "make it yours",
        );

    return (
        <div className="w-full max-w-xl overflow-hidden rounded-xl border">
            <div className="flex justify-center border-b bg-muted-accent p-2">
                <ToggleGroup
                    multiple
                    label="Format of the words"
                    variant="ghost"
                    value={picked}
                    onValueChange={setPicked}
                >
                    {formats.map(({ value, label, icon: Icon }) => (
                        <ToggleGroupItem
                            key={value}
                            value={value}
                            aria-label={label}
                        >
                            <Icon aria-hidden="true" />
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>

            <article className="flex flex-col gap-3 p-6">
                <Text variant="title" as="h3">
                    Pick a component, then {words}.
                </Text>
                <Text className="text-sm">
                    <TextFormat as="strong">linen-ui</TextFormat> copies the
                    code into your project, so you can change{" "}
                    <TextFormat as="emphasis">every</TextFormat> line of it. The
                    theme is <TextFormat as="delete">in many files</TextFormat>{" "}
                    <TextFormat as="insert">in one file</TextFormat>.
                    <TextFormat as="superscript">1</TextFormat>
                </Text>
                <Text variant="small" className="border-t pt-3">
                    <TextFormat as="superscript">1</TextFormat> It is your
                    global stylesheet.
                </Text>
            </article>
        </div>
    );
}
