import type { JSX } from "react";
import { ArrowRightIcon, SparklesIcon } from "lucide-react";

import { createMetadata } from "@/app/seo";
import { URLS } from "@/constants/url.constant";
import { VERSION } from "@/constants/version.constant";
import { getLibraryCommands } from "./_utils/package-commands.util";

import { PageHeader } from "./_components/PageHeader";
import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { List, ListItem } from "@/components/ui/list";
import { SiteText } from "@/app/_components/site/SiteText";
import { TextFormat } from "@/components/ui/text-format";
import { PagePattern, SectionPattern } from "./_components/PagePattern";

export const metadata = createMetadata(
    "Get Started",
    "What linen-ui is, why it is different, and how to start with one command.",
);

/** Renders the page that says what the library is for. */
export default function DocsPage(): JSX.Element {
    return (
        <div>
            <SiteText
                as="tag"
                className="mbe-2 flex items-center gap-2 text-sm tracking-widest text-secondary-dark"
            >
                <SparklesIcon className="size-4" />
                The UI library for people and AI agents
            </SiteText>

            <PageHeader page={{ path: "/docs", title: 'guide "Get Started"' }}>
                <SiteText id="get-started" as="heading" data-quick-link="true">
                    Get Started
                </SiteText>
                <SiteText className="mbs-2 max-w-3xl text-muted-foreground">
                    linen-ui is a library of beautifully designed, efficiently
                    built, open source raw UI primitives that can be used to
                    build projects of any scale. Developers use them as ordinary
                    code that they own, and AI agents build and edit pages with
                    the same components.
                </SiteText>
            </PageHeader>

            <div
                id="why"
                className="mbs-6 grid items-center gap-6 desktop:grid-cols-2"
                data-quick-link="true"
            >
                <div>
                    <SiteText as="subtitle" element="h2">
                        Why linen-ui?
                    </SiteText>

                    <List className="ms-4 mbs-3 space-y-2">
                        <ListItem>
                            <TextFormat>You own the code:</TextFormat> the CLI
                            copies readable source files into your project, so
                            nothing is hidden and every line is yours to change.
                        </ListItem>
                        <ListItem>
                            <TextFormat>AI agent native:</TextFormat> an agent
                            changes a page with a few short lines, and every
                            line is checked before it is applied.
                        </ListItem>
                        <ListItem>
                            <TextFormat>Accessible by default:</TextFormat>{" "}
                            keyboard control, focus management, ARIA labels and
                            right-to-left layouts are built in.
                        </ListItem>
                        <ListItem>
                            <TextFormat>Updates that respect you:</TextFormat>{" "}
                            the CLI shows what changed and never replaces your
                            edits unless you ask.
                        </ListItem>
                    </List>
                </div>

                <div className="min-w-0 rounded-xl border bg-background p-6 shadow-lg">
                    <SiteText as="tag" className="text-muted-foreground">
                        Quick start
                    </SiteText>

                    <CommandTabs
                        label="Command that sets the library up"
                        commands={getLibraryCommands("init")}
                    />

                    <List className="ms-4 mbs-3 space-y-2">
                        <ListItem>
                            The init command writes
                            &quot;linen.config.json&quot;.
                        </ListItem>
                        <ListItem>
                            Copies the theme into your global stylesheet.
                        </ListItem>
                        <ListItem>
                            Installs &quot;linen-ui&quot; in the project.
                        </ListItem>
                    </List>
                </div>
            </div>

            <SectionPattern place={1} />
            <SiteText
                id="ai-agents"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Native to{" "}
                <SiteText as="span" className="text-secondary-dark">
                    AI agents
                </SiteText>
            </SiteText>
            <SiteText className="mbs-3">
                Most AI tools change a page by reading and rewriting its source
                code. With <TextFormat>linen-ui</TextFormat> a page can also be
                stored as data, so an agent reads a short outline of it and
                answers with only the lines that change.
            </SiteText>

            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    <TextFormat>Fewer tokens:</TextFormat> the agent never reads
                    or rewrites your source files to change a page.
                </ListItem>
                <ListItem>
                    <TextFormat>Safe by design:</TextFormat> an unknown
                    component, prop or value is refused with the reason, and a
                    change applies completely or not at all.
                </ListItem>
                <ListItem>
                    <TextFormat>Easy to undo:</TextFormat> each change is one
                    step in the history of the page.
                </ListItem>
                <ListItem>
                    <TextFormat>Your components, your model:</TextFormat> the
                    agent uses the components you copied, in your design, and it
                    works with any AI model.
                </ListItem>
                <ListItem>
                    <TextFormat>Ready for AI products:</TextFormat> build your
                    own assistant with{" "}
                    <SiteLink
                        href={`${URLS.DOCS}/elements/chat`}
                        className="text-secondary-dark"
                    >
                        Chat
                    </SiteLink>
                    ,{" "}
                    <SiteLink
                        href={`${URLS.DOCS}/elements/prompt-input`}
                        className="text-secondary-dark"
                    >
                        Prompt Input
                    </SiteLink>{" "}
                    and{" "}
                    <SiteLink
                        href={`${URLS.DOCS}/elements/agent`}
                        className="text-secondary-dark"
                    >
                        Agent
                    </SiteLink>
                    , which shows the reasoning, tool calls, plans and sources
                    of a reply.
                </ListItem>
            </List>

            <SiteText
                id="goal"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Goal of{" "}
                <SiteText as="span" className="text-secondary-dark">
                    linen-ui
                </SiteText>
            </SiteText>
            <SiteText className="mbs-3">
                This isn’t just another component library —{" "}
                <TextFormat>it’s how you build your own.</TextFormat>
            </SiteText>
            <SiteText className="mbs-3">
                Traditional UI libraries typically follow a one-size-fits-all
                approach: you install a package, import pre-built components,
                and start using them right away. That works fine — until you
                need deeper customization, a different design language, or
                components that don’t exist in the library. You end up
                overriding styles, wrapping components, or combining libraries
                that don’t quite align with each other.
            </SiteText>
            <SiteText className="mbs-3">
                <TextFormat>linen-ui</TextFormat> is built to solve this. It’s
                not a closed system of rigid components. You can either choose
                to stay <TextFormat>low-code/no-code</TextFormat> and use the
                library as it is, or use it as a{" "}
                <TextFormat>framework</TextFormat> for creating, scaling, and
                maintaining your own design system.
            </SiteText>
            <SiteText className="mbs-3">
                You might say that there are other libraries that do this, and
                you would be correct. But none of them give you the raw code
                accessibility that <TextFormat>linen-ui</TextFormat> does. Even
                when you use other open source libraries, you still end up with
                a black box of code that you can&apos;t easily understand or
                modify. And sometimes the code is so complex that you don&apos;t
                even know where to start. That&apos;s why{" "}
                <TextFormat>linen-ui</TextFormat> is different.
            </SiteText>
            <SiteText className="mbs-3">
                <TextFormat className="text-secondary-dark">
                    Personal feelings:
                </TextFormat>{" "}
                In one way it is also satisfying my own hunger to create a
                solution for the <TextFormat>developer community</TextFormat>{" "}
                and all my <TextFormat>developer friends</TextFormat> worldwide
                who are looking for a way to build their own design system and
                own every single line of their code by heart, not only by the{" "}
                <TextFormat>label of open source</TextFormat>.
            </SiteText>

            <SiteText
                id="usage"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Usage
            </SiteText>

            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    <SiteText className="font-medium">
                        Low-code/no-code usage.
                    </SiteText>
                    <SiteText className="mbs-1.5 border-l-2 ps-3 italic">
                        You can use the library as it is, without creating your
                        own design system. This is the easiest way to get
                        started. Just pick the components you need, get the code
                        using the CLI and use them in your project.
                    </SiteText>
                </ListItem>

                <ListItem className="mbs-3">
                    <SiteText className="font-medium">
                        Use as a framework.
                    </SiteText>
                    <SiteText className="mbs-1.5 border-l-2 ps-3 italic">
                        You can create your own design system by using the
                        library as a framework. This is the most powerful way to
                        use this library. The code follows the same patterns
                        everywhere and is easy to understand, so you can change
                        every part of a component to your own needs.
                    </SiteText>
                </ListItem>

                <ListItem className="mbs-3">
                    <SiteText className="font-medium">
                        Let an AI agent build with it.
                    </SiteText>
                    <SiteText className="mbs-1.5 border-l-2 ps-3 italic">
                        You can connect the AI model of your choice and let it
                        create and edit pages with the components of your
                        project. Your team keeps working on the same components
                        in code.
                    </SiteText>
                </ListItem>
            </List>

            <SectionPattern place={2} />
            <SiteText
                id="reusability"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Reusability
            </SiteText>
            <SiteText className="mbs-3">
                The library is designed to be <TextFormat>reusable</TextFormat>.
                We avoid creating a new component for every use case. Instead we
                focus on the most{" "}
                <TextFormat>basic and reusable building blocks</TextFormat> that
                can be used in multiple complex use cases.
            </SiteText>
            <SiteText className="mbs-3">
                It also means there is less code to maintain and less code to
                learn. That&apos;s why it is{" "}
                <TextFormat>super efficient for large teams</TextFormat> as well
                as <TextFormat>perfect for LLMs</TextFormat> to understand and
                generate code.
            </SiteText>

            <div className="mbs-12 laptop:mbs-16">
                <SiteText id="product-tenets" as="title" data-quick-link="true">
                    Product tenets
                </SiteText>

                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        This library follows SOLID, DRY, and KISS. Every
                        component is transparent and ready for audits.
                    </ListItem>
                    <ListItem>
                        One definition: The props, values and defaults of a
                        component are written once, for developers and AI agents
                        alike.
                    </ListItem>
                    <ListItem>
                        Framework-free core: The main library does not depend on
                        any framework, so it runs in the browser and on the
                        server.
                    </ListItem>
                    <ListItem>
                        Consistent motion: Each element ships with small,
                        GPU-friendly animations.
                    </ListItem>
                    <ListItem>
                        One theme: Colors, sizes and motion come from one CSS
                        file, with light and dark mode.
                    </ListItem>
                    <ListItem>
                        Project awareness: The CLI detects how your project is
                        set up, including shared packages of a monorepo.
                    </ListItem>
                    <ListItem>
                        Ready for regulated teams: Predictable directories,
                        lint-ready TypeScript, and alias templates.
                    </ListItem>
                </List>
            </div>

            <div className="mbs-12 laptop:mbs-16">
                <SiteText id="docs" as="title" data-quick-link="true">
                    Example-driven docs
                </SiteText>

                <div className="relative isolate mbs-3 grid gap-6 overflow-hidden rounded-xl border p-6 shadow-lg tablet:grid-cols-3">
                    <PagePattern
                        place="box"
                        className="inset-0 mask-[radial-gradient(92%_100%_at_top,#000,transparent)]"
                    />
                    <div className="flex flex-col">
                        <SiteText as="subtitle">Components</SiteText>
                        <SiteText
                            as="body-small"
                            className="mbe-3 text-muted-foreground"
                        >
                            Detailed docs for all elements, each with CLI and
                            manual installation guides.
                        </SiteText>
                        <SiteLink
                            href={`${URLS.DOCS}/components`}
                            className="mbs-auto text-secondary-dark"
                        >
                            View registry <ArrowRightIcon className="size-4" />
                        </SiteLink>
                    </div>

                    <div className="flex flex-col">
                        <SiteText as="subtitle">Configuration</SiteText>
                        <SiteText
                            as="body-small"
                            className="mbe-3 text-muted-foreground"
                        >
                            Learn everything about
                            &quot;linen.config.json&quot;, aliasing, and
                            registry overrides.
                        </SiteText>
                        <SiteLink
                            href={`${URLS.DOCS}/configuration`}
                            className="mbs-auto text-secondary-dark"
                        >
                            Open config docs{" "}
                            <ArrowRightIcon className="size-4" />
                        </SiteLink>
                    </div>

                    <div className="flex flex-col">
                        <SiteText as="subtitle">Styling</SiteText>
                        <SiteText
                            as="body-small"
                            className="mbe-3 text-muted-foreground"
                        >
                            See how the theme works with Tailwind and learn how
                            to change its CSS variables safely.
                        </SiteText>
                        <SiteLink
                            href={`${URLS.DOCS}/styling`}
                            className="mbs-auto text-secondary-dark"
                        >
                            Go to styling docs{" "}
                            <ArrowRightIcon className="size-4" />
                        </SiteLink>
                    </div>

                    <div className="flex flex-col">
                        <SiteText as="subtitle">Theme Builder</SiteText>
                        <SiteText
                            as="body-small"
                            className="mbe-3 text-muted-foreground"
                        >
                            Pick colors, corners and a font on real screens,
                            then put them in your project with one command.
                        </SiteText>
                        <SiteLink
                            href={`${URLS.DOCS}/theme`}
                            className="mbs-auto text-secondary-dark"
                        >
                            Open the Theme Builder{" "}
                            <ArrowRightIcon className="size-4" />
                        </SiteLink>
                    </div>

                    <div className="flex flex-col">
                        <SiteText as="subtitle">AI Tools</SiteText>
                        <SiteText
                            as="body-small"
                            className="mbe-3 text-muted-foreground"
                        >
                            Connect your AI coding tool, so it finds components
                            and reads their props itself.
                        </SiteText>
                        <SiteLink
                            href={`${URLS.DOCS}/ai-tools`}
                            className="mbs-auto text-secondary-dark"
                        >
                            Set up your AI tool{" "}
                            <ArrowRightIcon className="size-4" />
                        </SiteLink>
                    </div>

                    <div className="flex flex-col">
                        <SiteText as="subtitle">Guides</SiteText>
                        <SiteText
                            as="body-small"
                            className="mbe-3 text-muted-foreground"
                        >
                            Step by step for your setup: Next.js, Vite, a
                            monorepo, forms, dark mode and moving from another
                            library.
                        </SiteText>
                        <SiteLink
                            href={`${URLS.DOCS}/nextjs`}
                            className="mbs-auto text-secondary-dark"
                        >
                            Start with Next.js{" "}
                            <ArrowRightIcon className="size-4" />
                        </SiteLink>
                    </div>
                </div>
            </div>

            <SectionPattern place={3} />
            <div
                id="structure"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                <SiteText as="title">Folder structure</SiteText>

                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        <TextFormat>/components/ui/button:</TextFormat> An
                        element: primitives such as button, dialog, input, etc.
                        with typed props and subtle transitions.
                    </ListItem>
                    <ListItem>
                        <TextFormat>/components/ui/card-module:</TextFormat> A
                        module: a higher-level component / combination of
                        primitives.
                    </ListItem>
                    <ListItem>
                        <TextFormat>button.tsx:</TextFormat> The code of the
                        component.
                    </ListItem>
                    <ListItem>
                        <TextFormat>button-definition.ts:</TextFormat> The props
                        of the component, with their values, defaults and
                        classes. AI agents read it too.
                    </ListItem>
                    <ListItem>
                        <TextFormat>index.ts:</TextFormat> Exports everything of
                        the folder.
                    </ListItem>
                    <ListItem>
                        <TextFormat>/components/ui/catalog.ts:</TextFormat> The
                        list of your components that an AI agent may use. The
                        CLI keeps it up to date.
                    </ListItem>
                </List>
            </div>

            <div
                id="releases"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                <SiteText as="title">Releases</SiteText>
                <SiteText className="mbs-3 font-semibold">{VERSION}</SiteText>
                <SiteText as="body-small" className="text-muted-foreground">
                    A framework-free core, elements made of parts, and a CLI.
                </SiteText>

                <SiteLink
                    href={`${URLS.DOCS}/releases`}
                    className="mbs-3 text-secondary-dark"
                >
                    View full releases timeline{" "}
                    <ArrowRightIcon className="size-4" />
                </SiteLink>
            </div>
        </div>
    );
}
