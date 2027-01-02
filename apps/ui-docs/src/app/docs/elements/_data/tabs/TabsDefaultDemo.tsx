import type { JSX } from "react";
import Link from "next/link";
import {
    ArrowRightIcon,
    BlocksIcon,
    CheckIcon,
    PaletteIcon,
    RocketIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs";

const topics = [
    {
        value: "build",
        label: "Build",
        icon: BlocksIcon,
        title: "Start with ready parts",
        text: "Pick the components your page needs. The code is copied into your project, so it is yours.",
        points: ["Add one or many", "Change any line", "Works by keyboard"],
        link: "See the components",
        href: "/docs/components",
        picture: 113,
        alt: "A laptop on a wooden desk under a lamp",
    },
    {
        value: "style",
        label: "Style",
        icon: PaletteIcon,
        title: "Make it look like you",
        text: "Colors and corners live in one file. Change a value there, and every component follows.",
        points: [
            "Light and dark",
            "One place for colors",
            "One value for corners",
        ],
        link: "Change the theme",
        href: "/docs/styling",
        picture: 101,
        alt: "Fruit and vegetables at a market",
    },
    {
        value: "ship",
        label: "Ship",
        icon: RocketIcon,
        title: "Keep it up to date",
        text: "See what is new, then update what you use. Components you edited stay as they are.",
        points: [
            "See the changes first",
            "Update one or all",
            "Check for problems",
        ],
        link: "Read the commands",
        href: "/docs/commands",
        picture: 42,
        alt: "A seedling growing out of moss",
    },
];

export function TabsDefaultDemo(): JSX.Element {
    return (
        <Tabs defaultValue="build" className="max-w-3xl items-center gap-3">
            <TabList label="Ways to use linen-ui">
                {topics.map(({ value, label, icon: Icon }) => (
                    <Tab key={value} value={value} className="mobile:px-4">
                        <Icon className="size-4" aria-hidden="true" />
                        {label}
                    </Tab>
                ))}
            </TabList>

            {topics.map((topic) => (
                <TabPanel
                    key={topic.value}
                    value={topic.value}
                    className="grid w-full gap-4 rounded-xl border p-2 tablet:min-h-72 tablet:grid-cols-2"
                >
                    <img
                        src={`${URLS.IMAGE_URLS.NATURE}/${topic.picture}.webp`}
                        alt={topic.alt}
                        className="h-40 w-full rounded-md object-cover tablet:h-full"
                    />
                    <div className="flex flex-col items-start justify-center gap-3 p-2">
                        <div>
                            <h3 className="text-lg leading-6 font-semibold">
                                {topic.title}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {topic.text}
                            </p>
                        </div>
                        <ul className="flex flex-col gap-2 text-sm">
                            {topic.points.map((point) => (
                                <li
                                    key={point}
                                    className="flex items-center gap-2"
                                >
                                    <CheckIcon
                                        className="size-4 shrink-0 text-success-dark"
                                        aria-hidden="true"
                                    />
                                    {point}
                                </li>
                            ))}
                        </ul>
                        <Button asChild size="sm">
                            <Link href={topic.href}>
                                {topic.link}
                                <ArrowRightIcon aria-hidden="true" />
                            </Link>
                        </Button>
                    </div>
                </TabPanel>
            ))}
        </Tabs>
    );
}
