import type { JSX } from "react";
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    BlocksIcon,
    HistoryIcon,
} from "lucide-react";

import { Link } from "@/components/ui/link";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { URLS } from "@/constants/url.constant";

export function LinkButtonDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-2 gap-2 mobile:flex mobile:flex-wrap mobile:justify-center">
            <Link href="/docs" button="primary">
                Get started
                <ArrowRightIcon aria-hidden="true" />
            </Link>
            <Link href="/docs/components" button="secondary">
                <BlocksIcon aria-hidden="true" />
                Components
            </Link>
            <Link href={URLS.LINEN_UI_GITHUB} button="outline" target="_blank">
                GitHub
                <VisuallyHidden>(opens in a new tab)</VisuallyHidden>
                <ArrowUpRightIcon aria-hidden="true" />
            </Link>
            <Link href="/docs/releases" button="ghost">
                <HistoryIcon aria-hidden="true" />
                Releases
            </Link>
        </div>
    );
}
