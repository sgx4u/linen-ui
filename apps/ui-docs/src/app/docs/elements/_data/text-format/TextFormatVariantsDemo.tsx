import type { JSX } from "react";

import { Text } from "@/components/ui/text";
import { TextFormat } from "@/components/ui/text-format";

const variants = [
    { value: "bold", before: "Press ", words: "Save", after: " when done." },
    { value: "strong", before: "This ", words: "cannot", after: " be undone." },
    { value: "italic", before: "The word ", words: "theme", after: " is new." },
    { value: "emphasis", before: "Do it ", words: "before", after: " that." },
    { value: "underline", before: "Your ", words: "own", after: " colors." },
    { value: "insert", before: "Now with ", words: "dark mode", after: "." },
    { value: "strikethrough", before: "", words: "Add icons", after: "" },
    { value: "delete", before: "It is ", words: "very", after: " fast." },
    { value: "mark", before: "Read ", words: "this part", after: " first." },
    { value: "small", before: "Saved ", words: "as a draft", after: "" },
    { value: "superscript", before: "A page of 10 m", words: "2", after: "" },
    { value: "subscript", before: "Water is H", words: "2", after: "O." },
] as const;

export function TextFormatVariantsDemo(): JSX.Element {
    return (
        <dl className="grid w-full max-w-2xl gap-x-6 tablet:grid-cols-2">
            {variants.map(({ value, before, words, after }) => (
                <div
                    key={value}
                    className="flex items-baseline justify-between gap-2 border-b py-3"
                >
                    <dt className="font-mono text-xs text-muted-foreground">
                        {value}
                    </dt>
                    <dd>
                        <Text>
                            {before}
                            <TextFormat as={value}>{words}</TextFormat>
                            {after}
                        </Text>
                    </dd>
                </div>
            ))}
        </dl>
    );
}
