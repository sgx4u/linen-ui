import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { IMAGES } from "@/constants/image.constant";

export function ImageThemeDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3 text-center">
            <Image
                src={IMAGES.LOGO_DARK}
                alt="Linen UI"
                className="h-24 dark:hidden"
            />
            <Image
                src={IMAGES.LOGO}
                alt="Linen UI"
                className="hidden h-24 dark:block"
            />
            <p className="text-sm text-muted-foreground">
                A dark logo on a light page, and a light one on a dark page.
                Change the theme of this website to see it.
            </p>
        </div>
    );
}
