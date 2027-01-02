import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { URLS } from "@/constants/url.constant";
import { cliCommands } from "../commands/_data/cli.data";
import {
    getInstallCommands,
    getLibraryCommands,
} from "../_utils/package-commands.util";

import { PageHeader } from "../_components/PageHeader";
import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { List, ListItem } from "@/components/ui/list";
import { TextFormat } from "@/components/ui/text-format";

import { Installation } from "../elements/[name]/_components/Installation";
import { SectionPattern } from "../_components/PagePattern";

export const metadata = createMetadata(
    "Installation",
    "Set up linen-ui in a new or an existing project and add your first component.",
);

/** Renders the page about setting a project up. */
export default function InstallationPage(): JSX.Element {
    return (
        <div>
            <PageHeader
                page={{
                    path: "/docs/installation",
                    title: 'guide "Installation"',
                }}
            >
                <SiteText id="installation" as="heading" data-quick-link="true">
                    Installation
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    You&apos;ll need to initialize the library first. Then the
                    easiest way to proceed is to use the CLI to install the
                    components and their dependencies. You can also install the
                    components manually by copying the files and putting them in
                    your project.
                </SiteText>
            </PageHeader>

            <SiteText
                id="initialize"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Initialize
            </SiteText>
            <SiteText className="mbs-3">
                Run this in the folder of an existing project.
            </SiteText>

            <CommandTabs
                label="Command that sets the library up"
                commands={getLibraryCommands("init")}
            />

            <SiteText className="mbs-3">What the command does:</SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    Installs &quot;linen-ui&quot; in your project.
                </ListItem>
                <ListItem>
                    Copies the theme to the end of your global stylesheet, such
                    as &quot;globals.css&quot;.
                </ListItem>
                <ListItem>
                    Writes &quot;linen.config.json&quot;, which every other
                    command reads.
                </ListItem>
            </List>

            <SiteText className="mbs-3">
                <TextFormat className="text-danger-dark">Note:</TextFormat> The
                project needs{" "}
                <TextFormat>React 19 and Tailwind CSS 4.3 or later</TextFormat>.
                It works with <TextFormat>Next.js</TextFormat> (App Router) and{" "}
                <TextFormat>Vite</TextFormat>, and needs an import alias such as
                &quot;@/*&quot;. A Vite project also needs the
                &quot;@tailwindcss/vite&quot; plugin. The command checks this
                first and changes nothing when something is missing.
            </SiteText>

            <SiteText className="mbs-3">
                For each step in order, read the guide for{" "}
                <SiteLink
                    href={`${URLS.DOCS}/nextjs`}
                    className="text-secondary-dark"
                >
                    Next.js
                </SiteLink>
                ,{" "}
                <SiteLink
                    href={`${URLS.DOCS}/vite`}
                    className="text-secondary-dark"
                >
                    Vite
                </SiteLink>{" "}
                or a{" "}
                <SiteLink
                    href={`${URLS.DOCS}/monorepo`}
                    className="text-secondary-dark"
                >
                    monorepo
                </SiteLink>
                .
            </SiteText>

            <SiteText
                id="add-components"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Add components (example)
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                Once you have initialized the library, you can add components to
                your project.
            </SiteText>

            <SectionPattern place={1} />
            <div id="methods" data-quick-link="true">
                <Installation name="button" />
            </div>

            <SiteText
                id="cli-usage"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                CLI usage (alternative)
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                You can also install the library in your project. Then each
                command is shorter.
            </SiteText>

            <CommandTabs
                label="Command that installs the library"
                commands={getInstallCommands(["linen-ui@latest"])}
            />

            <SiteText as="subtitle" className="mbs-8 laptop:mbs-12">
                <SiteText as="span" className="text-secondary-dark">
                    Note:
                </SiteText>{" "}
                The commands once linen-ui is installed.
            </SiteText>
            <div className="mbs-3 flex flex-col gap-2">
                {cliCommands.map(({ name }) => (
                    <SiteText key={name}>
                        <TextFormat as="bold">
                            {name.split(" ")[0]}
                            :
                        </TextFormat>{" "}
                        pnpm linen-ui {name}
                    </SiteText>
                ))}
                <SiteText>
                    <TextFormat as="bold">help:</TextFormat> pnpm linen-ui
                    --help
                </SiteText>
            </div>
            <SiteText className="mbs-3">
                <SiteLink
                    href={`${URLS.DOCS}/commands`}
                    className="text-secondary-dark"
                >
                    Commands
                </SiteLink>{" "}
                says what each one does.
            </SiteText>
        </div>
    );
}
