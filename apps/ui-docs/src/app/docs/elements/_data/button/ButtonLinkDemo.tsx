import type { JSX } from "react";
import NextLink from "next/link";
import { BookOpenIcon, ExternalLinkIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ButtonLinkDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <Button asChild>
                <NextLink href="/docs/installation">
                    <BookOpenIcon aria-hidden="true" />
                    Read the docs
                </NextLink>
            </Button>
            <Button asChild variant="outline">
                <a
                    href="https://github.com/sgx4u/linen-ui"
                    target="_blank"
                    rel="noreferrer"
                >
                    View on GitHub
                    <ExternalLinkIcon aria-hidden="true" />
                </a>
            </Button>
            <Button asChild variant="link">
                <NextLink href="/docs/releases">What is new</NextLink>
            </Button>
        </div>
    );
}
