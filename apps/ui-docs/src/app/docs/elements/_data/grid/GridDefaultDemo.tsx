import type { JSX } from "react";
import Link from "next/link";

import { Grid } from "@/components/ui/grid";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const GUIDES = [
    {
        title: "Installation",
        text: "Add the library to your project.",
        href: "/docs/installation",
        file: "42.webp",
    },
    {
        title: "Styling",
        text: "Make the elements look like yours.",
        href: "/docs/styling",
        file: "84.webp",
    },
    {
        title: "Components",
        text: "Find the element you need.",
        href: "/docs/components",
        file: "90.webp",
    },
    {
        title: "Configuration",
        text: "Choose where the files go.",
        href: "/docs/configuration",
        file: "96.webp",
    },
    {
        title: "Commands",
        text: "See what the command can do.",
        href: "/docs/commands",
        file: "74.webp",
    },
    {
        title: "Contributing",
        text: "Help the library grow.",
        href: "/docs/contributing",
        file: "34.webp",
    },
];

export function GridDefaultDemo(): JSX.Element {
    return (
        <Grid className="w-full max-w-4xl">
            {GUIDES.map(({ title, text, href, file }) => (
                <Link
                    key={href}
                    href={href}
                    className="group flex flex-col overflow-hidden rounded-xl border"
                >
                    <span className="block h-28 overflow-hidden">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${file}`}
                            alt=""
                            className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                        />
                    </span>
                    <span className="p-4">
                        <span className="block text-lg leading-6 font-semibold">
                            {title}
                        </span>
                        <span className="block text-sm text-muted-foreground">
                            {text}
                        </span>
                    </span>
                </Link>
            ))}
        </Grid>
    );
}
