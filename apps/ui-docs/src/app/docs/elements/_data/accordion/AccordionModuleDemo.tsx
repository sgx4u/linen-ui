import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { AccordionModule } from "@/components/ui/accordion-module";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";
import { Image } from "@/components/ui/image";

const code = `<AccordionModule
    items={[
        { value: "a", title: "One", content: "..." },
        { value: "b", title: "Two", content: "..." },
    ]}
/>`;

const operations = ["add", "update", "move", "remove", "setStyle"];

export function AccordionModuleDemo(): JSX.Element {
    return (
        <AccordionModule
            className="max-w-lg"
            defaultValue={["module"]}
            items={[
                {
                    value: "module",
                    title: "What is a module in linen-ui?",
                    content: (
                        <>
                            <p>
                                A ready-made arrangement of an element&apos;s
                                parts. This accordion comes from one list of
                                items, with no parts written by hand:
                            </p>
                            <CodeBlock
                                code={code}
                                label="Accordion module"
                                controls="copy"
                                defaultWrapped
                            />
                        </>
                    ),
                    contentProps: { className: "space-y-3 text-sm" },
                },
                {
                    value: "when",
                    title: "When should I use the parts instead?",
                    content: "When you need your own layout, such as an icon beside a title or a different design for one item. The module is built from the same parts, so both look alike.",
                    contentProps: { className: "text-sm" },
                },
                {
                    value: "agents",
                    title: "How do AI agents use it?",
                    content: (
                        <>
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/110.webp`}
                                alt="A robot hand that holds a glowing brain"
                                className="h-36 w-full rounded-md"
                            />
                            <p>
                                An agent changes a page document through five
                                named operations. It never writes raw code or
                                class names.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {operations.map((operation) => (
                                    <Badge
                                        key={operation}
                                        variant="secondary-light"
                                        className="font-mono"
                                    >
                                        {operation}
                                    </Badge>
                                ))}
                            </div>
                        </>
                    ),
                    contentProps: { className: "space-y-3 text-sm" },
                },
            ]}
        />
    );
}
