import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { getLibraryCommands } from "../_utils/package-commands.util";
import { cliCommands, cliOptions } from "./_data/cli.data";

import { PageHeader } from "../_components/PageHeader";
import { List, ListItem } from "@/components/ui/list";
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { FramedTable } from "../_components/FramedTable";
import { TextFormat } from "@/components/ui/text-format";
import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteText } from "@/app/_components/site/SiteText";
import { SectionPattern } from "../_components/PagePattern";

export const metadata = createMetadata(
    "Commands",
    "Every command of linen-ui and its options: add, update, compare and remove components.",
);

/** Renders the page that lists the commands. */
export default function CommandsPage(): JSX.Element {
    return (
        <div>
            <PageHeader
                page={{ path: "/docs/commands", title: 'guide "Commands"' }}
            >
                <SiteText id="commands" as="heading" data-quick-link="true">
                    Commands
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    Install readable source files for each component and its
                    dependencies as per your needs. It validates inputs, checks
                    existing files, and avoids overwriting custom code unless
                    you explicitly allow it.
                </SiteText>
            </PageHeader>
            <SiteText className="mbs-3 text-muted-foreground">
                A name in &lt; &gt; is needed and a name in [ ] can be left out.
                The dots mean that you can give several names.
            </SiteText>

            <SiteText
                id="run"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Run a command
            </SiteText>
            <SiteText className="mbs-3">
                Every command starts the same way, in the folder of your
                project.
            </SiteText>
            <CommandTabs
                label="Command that adds components"
                commands={getLibraryCommands("add button card")}
            />

            <SiteText
                id="all-commands"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                All commands
            </SiteText>
            <FramedTable className="mbs-3">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-1/4 desktop:w-48">
                            Command
                        </TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="w-1/3 desktop:w-84">
                            Example
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {cliCommands.map((command) => (
                        <TableRow key={command.name}>
                            <TableCell>{command.name}</TableCell>
                            <TableCell>{command.description}</TableCell>
                            <TableCell>
                                <TextFormat as="strong">
                                    {command.usage}
                                </TextFormat>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </FramedTable>

            <SectionPattern place={1} />
            <SiteText
                id="options"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Options
            </SiteText>
            <FramedTable className="mbs-3">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-1/4 desktop:w-52">
                            Option
                        </TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="w-1/4 desktop:w-48">
                            Commands
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {cliOptions.map((option) => (
                        <TableRow key={option.name}>
                            <TableCell>{option.name}</TableCell>
                            <TableCell>{option.description}</TableCell>
                            <TableCell>{option.commands}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </FramedTable>

            <SiteText
                id="newer-version"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                When there is a newer version
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    &quot;add&quot; and &quot;update&quot; tell you about it and
                    ask if you want to upgrade. They never upgrade without a
                    yes.
                </ListItem>
                <ListItem>
                    With a yes, you get the new version of the package and of
                    every component you did not edit. You are asked about each
                    component you edited that has a newer version.
                </ListItem>
                <ListItem>
                    With a no, the components come from the version you have.
                </ListItem>
                <ListItem>
                    A script or an AI agent is never asked. It gets the version
                    you have and a note about the newer one, and can use
                    &quot;--upgrade&quot;.
                </ListItem>
                <ListItem>
                    Only a version without breaking changes is offered. A new
                    major version is mentioned, and you install it yourself.
                </ListItem>
            </List>

            <SiteText
                id="error-handling"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Error handling
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    A command checks what it needs before it changes anything.
                    When something is missing (e.g., config absent, unsupported
                    framework), it says what to fix, changes nothing and exits
                    with a non-zero status.
                </ListItem>
                <ListItem>
                    Logs explain exactly which packages were installed and which
                    components were copied, updated, removed, or kept.
                </ListItem>
                <ListItem>
                    A component you changed is only replaced or removed with the
                    &quot;--overwrite&quot; flag, protecting local
                    customizations from accidental overwrites. Use
                    &quot;--dry-run&quot; to see what a command would do.
                </ListItem>
            </List>
        </div>
    );
}
