"use client";

import type { JSX } from "react";
import NextLink from "next/link";
import {
    ArrowRightIcon,
    KeyboardIcon,
    MoonIcon,
    PaletteIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { AccordionModule } from "@/components/ui/accordion-module";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardTitle,
} from "@/components/ui/card";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";

const LINKS = [
    { name: "Docs", href: "/docs" },
    { name: "Components", href: "/docs/components" },
    { name: "Releases", href: "/docs/releases" },
];

const POINTS = [
    {
        title: "Your colors",
        text: "Change a few names and every page follows.",
        icon: PaletteIcon,
    },
    {
        title: "Light and dark",
        text: "Each theme has colors for both.",
        icon: MoonIcon,
    },
    {
        title: "Works by keyboard",
        text: "Every part can be reached without a mouse.",
        icon: KeyboardIcon,
    },
];

const QUESTIONS = [
    {
        value: "own",
        title: "Can I change the code?",
        content: "Yes. The command copies the files into your project, and they are yours to edit.",
    },
    {
        value: "theme",
        title: "Can I change the theme later?",
        content: "Yes. Run the command again with another code.",
    },
    {
        value: "some",
        title: "Do I need every component?",
        content: "No. Add only the ones you use.",
    },
];

/** Renders the home page of a website. */
export function WebsiteScreen(): JSX.Element {
    return (
        <>
            <header className="flex items-center gap-4 border-b px-4 py-3 @xl:px-8">
                <span className="me-auto text-sm font-semibold">
                    Linen UI Docs
                </span>
                <nav
                    aria-label="Sample website"
                    className="hidden gap-4 text-sm @xl:flex"
                >
                    {LINKS.map(({ name, href }) => (
                        <Link key={href} asChild>
                            <NextLink href={href}>{name}</NextLink>
                        </Link>
                    ))}
                </nav>
                <Button asChild size="sm">
                    <NextLink href="/docs/installation">Get started</NextLink>
                </Button>
            </header>

            <section className="grid items-center gap-8 bg-muted-accent px-4 py-12 @xl:grid-cols-2 @xl:px-8">
                <div>
                    <Badge variant="secondary-light">Made with Linen UI</Badge>
                    <h3 className="mbs-3 text-3xl font-bold tracking-tight text-balance @3xl:text-4xl">
                        Write docs that people enjoy
                    </h3>
                    <p className="mbs-2 text-muted-foreground">
                        Start with ready pages, bring your own theme, and
                        publish when you like it.
                    </p>
                    <div className="mbs-6 flex flex-wrap gap-2">
                        <Button asChild>
                            <NextLink href="/docs/installation">
                                Start writing
                                <ArrowRightIcon
                                    aria-hidden="true"
                                    className="rtl:rotate-180"
                                />
                            </NextLink>
                        </Button>
                        <Button asChild variant="outline">
                            <NextLink href="/docs/components">
                                See the components
                            </NextLink>
                        </Button>
                    </div>
                </div>
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/11.webp`}
                    alt="A mountain ridge at dusk"
                    className="aspect-4/3 w-full rounded-xl shadow-lg"
                />
            </section>

            <section className="grid gap-4 px-4 py-12 @xl:grid-cols-3 @xl:px-8">
                {POINTS.map(({ title, text, icon: Icon }) => (
                    <Card key={title} variant="outline">
                        <CardContent className="mbs-0">
                            <span className="mbe-4 flex size-10 items-center justify-center rounded-lg bg-muted-light text-primary">
                                <Icon className="size-5" aria-hidden="true" />
                            </span>
                        </CardContent>
                        <CardTitle level={4}>{title}</CardTitle>
                        <CardDescription>{text}</CardDescription>
                    </Card>
                ))}
            </section>

            <section className="grid items-start gap-8 px-4 pbe-12 @xl:grid-cols-2 @xl:px-8">
                <div>
                    <h4 className="text-lg leading-6 font-semibold">
                        Questions
                    </h4>
                    <AccordionModule
                        className="mbs-3"
                        defaultValue={["own"]}
                        items={QUESTIONS}
                    />
                </div>
                <form
                    className="grid gap-3 rounded-xl bg-primary p-6 text-primary-foreground"
                    onSubmit={(event) => event.preventDefault()}
                >
                    <h4 className="text-lg leading-6 font-semibold">
                        Hear about new pages
                    </h4>
                    <p className="text-sm">
                        One short email when something new is out.
                    </p>
                    <Input
                        type="email"
                        aria-label="Your email"
                        placeholder="you@example.com"
                        className="bg-background text-foreground"
                    />
                    <Button type="submit" variant="secondary">
                        Keep me posted
                    </Button>
                </form>
            </section>
        </>
    );
}
