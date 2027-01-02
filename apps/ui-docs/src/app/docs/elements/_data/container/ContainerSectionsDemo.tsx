import type { JSX } from "react";
import NextLink from "next/link";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Image } from "@/components/ui/image";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";

export function ContainerSectionsDemo(): JSX.Element {
    return (
        <div className="w-full overflow-hidden rounded-xl border">
            <header className="border-b">
                <Container
                    size="mobile"
                    className="flex h-12 items-center justify-between"
                >
                    <Text className="text-sm font-semibold">SGX4U</Text>
                    <Link asChild variant="plain" className="text-sm">
                        <NextLink href="/docs">Docs</NextLink>
                    </Link>
                </Container>
            </header>
            <section className="relative bg-dark text-light">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/16.webp`}
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-r from-dark to-transparent rtl:bg-linear-to-l" />
                <Container
                    size="mobile"
                    className="relative flex min-h-56 flex-col items-start justify-center gap-3"
                >
                    <div>
                        <Text variant="title" className="text-balance">
                            The picture fills the page
                        </Text>
                        <Text className="max-w-xs text-light">
                            The words stay in line with the header and the
                            footer.
                        </Text>
                    </div>
                    <Button
                        asChild
                        size="sm"
                        className="bg-light text-dark hover:bg-light hover:brightness-95"
                    >
                        <NextLink href="/docs/components">
                            See the elements
                        </NextLink>
                    </Button>
                </Container>
            </section>
            <footer className="bg-muted-accent">
                <Container
                    size="mobile"
                    className="flex h-12 items-center justify-between text-sm text-muted-foreground"
                >
                    <span>MIT licensed</span>
                    <Link asChild variant="plain">
                        <NextLink href="/docs/releases">Releases</NextLink>
                    </Link>
                </Container>
            </footer>
        </div>
    );
}
