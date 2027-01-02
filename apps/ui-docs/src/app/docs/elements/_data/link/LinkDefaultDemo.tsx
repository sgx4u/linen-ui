import type { JSX } from "react";
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    HistoryIcon,
    MapIcon,
} from "lucide-react";

import { Link } from "@/components/ui/link";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { URLS } from "@/constants/url.constant";

export function LinkDefaultDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <Link
                href="/docs"
                className="group relative block overflow-hidden rounded-xl"
            >
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/104.webp`}
                    alt=""
                    className="aspect-video w-full object-cover transition-transform duration-slow group-hover:scale-105 motion-reduce:transition-none"
                />
                <span className="absolute start-3 bottom-3 flex items-center gap-1.5 rounded-full bg-light py-1.5 ps-4 pe-3 text-sm font-medium text-dark">
                    Get started
                    <ArrowRightIcon
                        className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                        aria-hidden="true"
                    />
                </span>
            </Link>
            <p className="text-sm">
                Follow the{" "}
                <Link href="/docs/installation" variant="inline">
                    installation guide
                </Link>{" "}
                to add Linen UI to your project. Then read about{" "}
                <Link href="/docs/styling" variant="inline">
                    styling
                </Link>{" "}
                to make every color and corner your own.
            </p>
            <div className="flex flex-wrap gap-2 text-sm">
                <Link
                    href="/docs/releases"
                    variant="muted"
                    className="inline-flex items-center gap-1.5"
                >
                    <HistoryIcon className="size-4" aria-hidden="true" />
                    Releases
                </Link>
                <Link
                    href="/docs/roadmap"
                    variant="muted"
                    className="inline-flex items-center gap-1.5"
                >
                    <MapIcon className="size-4" aria-hidden="true" />
                    Roadmap
                </Link>
                <Link
                    href={URLS.LINEN_UI_GITHUB}
                    variant="muted"
                    target="_blank"
                    className="inline-flex items-center gap-1.5"
                >
                    GitHub
                    <VisuallyHidden>(opens in a new tab)</VisuallyHidden>
                    <ArrowUpRightIcon className="size-4" aria-hidden="true" />
                </Link>
            </div>
        </div>
    );
}
