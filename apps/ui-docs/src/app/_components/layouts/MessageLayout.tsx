import type { JSX, ReactNode } from "react";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { Image } from "@/components/ui/image";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";

import { Footer } from "../footer/Footer";
import { ThemeSwitcher } from "../ThemeSwitcher";

/** Renders a page that says there is nothing to show, with ways to go on. */
export function MessageLayout({
    title,
    children,
}: {
    /** The words under the logo. */
    title: ReactNode;
    /** What happened, in one or two sentences. */
    children: ReactNode;
}): JSX.Element {
    return (
        <main className="relative grid min-h-dvh w-full grid-rows-[1fr_auto_1fr] justify-items-center">
            <div className="absolute inset-0 z-[-1] size-full">
                <Image
                    src={`${URLS.IMAGE_URLS.BACKGROUND}/bg-abstract-triangle.svg`}
                    alt=""
                    className="flex size-full items-center justify-center opacity-50 dark:opacity-3"
                />
            </div>

            <ThemeSwitcher className="absolute top-5 right-5" />

            <div className="row-start-2 flex max-w-[min(800px,80dvw)] flex-col items-center gap-2 text-center">
                <div className="h-24 shrink-0 tablet:h-32 laptop:h-36">
                    <Image
                        src={IMAGES.LOGO_DARK}
                        className="h-full dark:hidden"
                        alt="Logo"
                        loading="eager"
                    />
                    <Image
                        src={IMAGES.LOGO}
                        className="hidden h-full dark:block"
                        alt="Logo"
                        loading="eager"
                    />
                </div>

                {title}

                <SiteText className="mbs-6 max-w-xl">{children}</SiteText>

                <div className="mbs-6 flex flex-col items-center gap-4 tablet:flex-row">
                    <SiteLink
                        href={URLS.DOCS}
                        button="primary"
                        className="h-auto w-44 px-12 py-4 text-lg"
                    >
                        Docs
                    </SiteLink>
                    <SiteLink
                        href={`${URLS.DOCS}/components`}
                        button="primary-outline"
                        className="h-auto w-44 px-12 py-4 text-lg"
                    >
                        Components
                    </SiteLink>
                </div>
            </div>

            <Footer className="row-start-3 self-end pbs-6 pbe-3" />
        </main>
    );
}
