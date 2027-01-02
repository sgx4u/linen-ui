import type { JSX } from "react";
import Link from "next/link";

import { Image } from "@/components/ui/image";
import { TooltipModule } from "@/components/ui/tooltip-module";
import { URLS } from "@/constants/url.constant";

const GUIDES = [
    { title: "Installation", href: "/docs/installation", file: "51.webp" },
    { title: "Styling", href: "/docs/styling", file: "101.webp" },
    { title: "Commands", href: "/docs/commands", file: "114.webp" },
];

export function ImageLinksDemo(): JSX.Element {
    return (
        <ul className="grid w-full max-w-xl grid-cols-3 gap-4">
            {GUIDES.map(({ title, href, file }) => (
                <li key={href}>
                    <TooltipModule label={title}>
                        <Link
                            href={href}
                            className="group block overflow-hidden rounded-xl"
                        >
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${file}`}
                                alt={title}
                                className="aspect-square w-full transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
                            />
                        </Link>
                    </TooltipModule>
                </li>
            ))}
        </ul>
    );
}
