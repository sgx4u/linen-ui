import type { JSX } from "react";
import { BookOpen, Paintbrush, SlidersHorizontal } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Image } from "@/components/ui/image";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { List, ListItem } from "@/components/ui/list";

const freedoms = [
    { title: "Read it", text: "No hidden wrapper", icon: BookOpen },
    { title: "Restyle it", text: "Plain Tailwind classes", icon: Paintbrush },
    {
        title: "Change it",
        text: "The behavior is yours too",
        icon: SlidersHorizontal,
    },
];

const requirements = [
    { label: "Built with", names: ["React 19", "Tailwind CSS 4"] },
    { label: "Works in", names: ["Next.js (App Router)", "Vite"] },
    { label: "Import alias", names: ["@/*"] },
];

const shortcuts = [
    { keys: ["tab"], text: "Move through the titles" },
    { keys: ["arrowup", "arrowdown"], text: "Go to the title above or below" },
    { keys: ["home", "end"], text: "Jump to the first or the last title" },
    { keys: ["enter", "space"], text: "Open or close a title" },
];

export function AccordionDefaultDemo(): JSX.Element {
    return (
        <Accordion className="max-w-lg" defaultValue={["what"]}>
            <AccordionItem value="what">
                <AccordionTrigger>What is linen-ui?</AccordionTrigger>
                <AccordionContent className="space-y-3 text-sm">
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/145.webp`}
                        alt="Pink and white petals on a branch"
                        className="h-44 w-full rounded-md"
                        loading="eager"
                    />
                    <p>
                        A UI library for people and AI agents. Each component is
                        defined once and used in two ways:
                    </p>
                    <List className="space-y-2">
                        <ListItem className="text-sm">
                            Developers write it as ordinary React JSX.
                        </ListItem>
                        <ListItem className="text-sm">
                            AI agents build and change pages with it through a
                            typed document.
                        </ListItem>
                    </List>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="unique">
                <AccordionTrigger>
                    What is unique about linen-ui?
                </AccordionTrigger>
                <AccordionContent className="space-y-3 text-sm">
                    <p>
                        The source code of every component is copied into your
                        project, so it is yours:
                    </p>
                    <div className="grid gap-4 mobile:grid-cols-3">
                        {freedoms.map(({ title, text, icon: Icon }) => (
                            <Card key={title} variant="outline" size="xs">
                                <Icon
                                    className="size-5 text-secondary-dark"
                                    aria-hidden="true"
                                />
                                <CardTitle className="text-sm">
                                    {title}
                                </CardTitle>
                                <CardDescription>{text}</CardDescription>
                            </Card>
                        ))}
                    </div>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="requirements">
                <AccordionTrigger>What does my project need?</AccordionTrigger>
                <AccordionContent>
                    <dl className="space-y-3 text-sm">
                        {requirements.map(({ label, names }) => (
                            <div
                                key={label}
                                className="flex flex-wrap items-center gap-2"
                            >
                                <dt className="w-full text-muted-foreground mobile:w-28">
                                    {label}
                                </dt>
                                {names.map((name) => (
                                    <dd key={name}>
                                        <Badge
                                            variant="secondary-light"
                                            size="lg"
                                        >
                                            {name}
                                        </Badge>
                                    </dd>
                                ))}
                            </div>
                        ))}
                    </dl>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="accessibility">
                <AccordionTrigger>
                    Can I use it with only a keyboard?
                </AccordionTrigger>
                <AccordionContent className="space-y-3 text-sm">
                    <p>Yes. Try these keys on this accordion:</p>
                    <ul className="space-y-2">
                        {shortcuts.map(({ keys, text }) => (
                            <li
                                key={text}
                                className="flex items-center justify-between gap-2"
                            >
                                {text}
                                <span className="flex gap-2">
                                    {keys.map((key) => (
                                        <KeyboardShortcut
                                            key={key}
                                            keys={key}
                                        />
                                    ))}
                                </span>
                            </li>
                        ))}
                    </ul>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}
