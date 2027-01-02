import type { JSX } from "react";
import NextLink from "next/link";

import { IMAGES } from "@/constants/image.constant";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardTitle,
} from "@/components/ui/card";
import { Image } from "@/components/ui/image";

export function CardDefaultDemo(): JSX.Element {
    return (
        <Card className="min-h-40 w-full max-w-lg">
            <CardTitle>linen-ui</CardTitle>
            <CardDescription>
                A library of beautifully designed, efficiently built, open
                source raw UI primitives that can be used to build projects of
                any scale.
            </CardDescription>

            <CardContent className="items-center justify-center py-4">
                <div className="h-13 shrink-0">
                    <Image
                        src={IMAGES.LOGO_DARK}
                        className="h-full dark:hidden"
                        alt="Logo"
                    />
                    <Image
                        src={IMAGES.LOGO}
                        className="hidden h-full dark:block"
                        alt="Logo"
                    />
                </div>

                <div className="h-6.5 shrink-0">
                    <Image
                        src={IMAGES.LOGO_TEXT_DARK}
                        className="h-full dark:hidden"
                        alt="Linen UI"
                    />
                    <Image
                        src={IMAGES.LOGO_TEXT_LIGHT}
                        className="hidden h-full dark:block"
                        alt="Linen UI"
                    />
                </div>
            </CardContent>

            <CardFooter>
                <Button asChild>
                    <NextLink href="/docs/installation">Get started</NextLink>
                </Button>
                <Button asChild variant="outline">
                    <NextLink href="/docs/components">
                        Browse components
                    </NextLink>
                </Button>
            </CardFooter>
        </Card>
    );
}
