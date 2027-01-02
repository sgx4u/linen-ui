import type { JSX } from "react";

import { Text } from "@/components/ui/text";

export function TextElementsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-3xl gap-4 tablet:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-xl border p-6">
                <Text variant="small">The same element, two looks</Text>
                <Text as="h3" variant="heading">
                    A large h3
                </Text>
                <Text as="h3" variant="subtitle">
                    A small h3
                </Text>
            </div>
            <div className="flex flex-col gap-3 rounded-xl border p-6">
                <Text variant="small">The same look, two elements</Text>
                <Text as="h3" variant="title">
                    A title in an h3
                </Text>
                <Text variant="title">A title in a p</Text>
            </div>
            <div className="flex flex-col gap-3 rounded-xl border p-6">
                <Text variant="small">A name inside a line</Text>
                <Text>
                    Import{" "}
                    <Text
                        as="code"
                        variant="small"
                        color="secondary"
                        className="rounded-md bg-muted-accent px-1.5 py-0.5"
                    >
                        Text
                    </Text>{" "}
                    and give it a{" "}
                    <Text as="span" color="success" className="font-medium">
                        color
                    </Text>
                    .
                </Text>
            </div>
            <div className="flex flex-col gap-3 rounded-xl border p-6">
                <Text variant="small">Lines that stay as you wrote them</Text>
                <Text as="pre" variant="small">
                    {"Colors\n  Light\n  Dark"}
                </Text>
            </div>
        </div>
    );
}
