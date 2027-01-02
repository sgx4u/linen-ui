import type { JSX } from "react";
import Link from "next/link";
import {
    ChevronRightIcon,
    DownloadIcon,
    PaletteIcon,
    SquarePlusIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const steps = [
    {
        title: "Set up",
        text: "Add linen-ui to your project",
        icon: DownloadIcon,
        href: "/docs/installation",
    },
    {
        title: "Add elements",
        text: "Pick the ones your page needs",
        icon: SquarePlusIcon,
        href: "/docs/components",
    },
    {
        title: "Make them yours",
        text: "Change the colors and styles",
        icon: PaletteIcon,
        href: "/docs/styling",
    },
];

export function StackDefaultDemo(): JSX.Element {
    return (
        <Stack className="w-full max-w-3xl tablet:flex-row tablet:gap-6">
            <img
                src={`${URLS.IMAGE_URLS.NATURE}/135.webp`}
                alt="Dark water in the evening light"
                className="h-44 w-full rounded-xl object-cover tablet:h-auto tablet:w-2/5"
            />
            <Stack className="min-w-0 flex-1 gap-3">
                <Stack direction="row" align="center" justify="between">
                    <h3 className="text-lg leading-6 font-semibold">
                        Your first page
                    </h3>
                    <Badge>v1.0.0</Badge>
                </Stack>
                <Stack gap="sm">
                    {steps.map(({ title, text, icon: Icon, href }) => (
                        <Link
                            key={title}
                            href={href}
                            className="rounded-xl border p-3 hover:bg-muted-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                            <Stack
                                direction="row"
                                gap="sm"
                                align="center"
                                className="flex-nowrap"
                            >
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted-accent">
                                    <Icon
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <Stack gap="none" className="min-w-0 flex-1">
                                    <span className="text-sm font-medium">
                                        {title}
                                    </span>
                                    <Text variant="small">{text}</Text>
                                </Stack>
                                <ChevronRightIcon
                                    className="size-4 shrink-0 text-muted-foreground"
                                    aria-hidden="true"
                                />
                            </Stack>
                        </Link>
                    ))}
                </Stack>
                <Stack direction="row" gap="sm" justify="end">
                    <Button asChild variant="outline">
                        <Link href="/docs">Read more</Link>
                    </Button>
                    <Button asChild>
                        <Link href="/docs/installation">Start</Link>
                    </Button>
                </Stack>
            </Stack>
        </Stack>
    );
}
