import type { JSX } from "react";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { Image } from "@/components/ui/image";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";

import { Footer } from "../_components/footer/Footer";
import {
    GradientCirclePink,
    GradientCirclePurple,
} from "../_components/Gradients";
import { ThemeSwitcher } from "../_components/ThemeSwitcher";
import { CardWall } from "./_components/CardWall";

/** Renders the first page of the website. */
export default function LandingPage(): JSX.Element {
    return (
        <main className="relative min-h-dvh w-full">
            <CardWall />
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute top-1/2 left-1/2 h-96 w-full max-w-2xl -translate-1/2">
                    <GradientCirclePink className="top-0 left-0 size-72" />
                    <GradientCirclePurple className="right-0 bottom-0 size-96" />
                </div>
            </div>

            <div className="relative flex min-h-dvh flex-col items-center before:min-h-4 before:grow before:basis-0">
                <ThemeSwitcher className="absolute top-4 right-4 size-10 rounded-full text-foreground [&_svg]:p-2" />

                <div className="flex max-w-[min(800px,80dvw)] flex-col items-center gap-2 text-center">
                    <div className="h-16 shrink-0 tablet:h-20 laptop:h-24">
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

                    <h1 className="mbs-2 h-7 shrink-0 tablet:h-8 laptop:h-9">
                        <Image
                            src={IMAGES.LOGO_TEXT_DARK}
                            className="h-full dark:hidden"
                            alt="Linen UI"
                            loading="eager"
                        />
                        <Image
                            src={IMAGES.LOGO_TEXT_LIGHT}
                            className="hidden h-full dark:block"
                            alt="Linen UI"
                            loading="eager"
                        />
                    </h1>

                    <SiteText className="mbs-6 max-w-xl">
                        A library of beautifully designed, efficiently built,
                        open source raw UI primitives that can be used to build
                        projects of any scale. Made for people and AI agents.
                    </SiteText>

                    <div className="mbs-6 flex flex-col items-center gap-4 tablet:flex-row">
                        <SiteLink
                            href={URLS.DOCS}
                            button="primary"
                            className="h-auto w-40 px-12 py-4 text-lg"
                        >
                            Get Started
                        </SiteLink>
                        <SiteLink
                            href={URLS.LINEN_UI_GITHUB}
                            button="primary-outline"
                            className="h-auto w-40 bg-background px-12 py-4 text-lg"
                        >
                            GitHub
                        </SiteLink>
                    </div>
                </div>

                <div className="flex grow basis-0 items-end">
                    <Footer className="pbs-12 pbe-3 tablet:pbs-3" />
                </div>
            </div>
        </main>
    );
}
