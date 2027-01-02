import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Container } from "@/components/ui/container";
import { Image } from "@/components/ui/image";
import { Text } from "@/components/ui/text";

export function ContainerReadingDemo(): JSX.Element {
    return (
        <Container size="mobile">
            <article className="flex flex-col gap-3">
                <Text variant="subtitle">Why short lines read better</Text>
                <AspectRatio ratio="wide" className="rounded-xl">
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/142.webp`}
                        alt="Bright pink flowers"
                    />
                </AspectRatio>
                <Text>
                    On a wide screen, a line of text can grow so long that your
                    eyes lose their place on the way back. The smallest
                    Container keeps each line short.
                </Text>
                <Text>
                    Use it for articles, forms and settings. On a phone it fills
                    the screen and keeps a small gap on both sides.
                </Text>
            </article>
        </Container>
    );
}
