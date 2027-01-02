import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import {
    configurationData,
    installedData,
    sharedAppData,
    sharedPackageData,
} from "./_data/configuration.data";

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
import { SiteText } from "@/app/_components/site/SiteText";
import { TextFormat } from "@/components/ui/text-format";

import { CodeBlock } from "@/components/ui/code-block";
import { SectionPattern } from "../_components/PagePattern";

export const metadata = createMetadata(
    "Configuration",
    "What each setting of linen.config.json does, for one app and for a monorepo.",
);

/** Renders the page about the configuration file. */
export default function ConfigurationPage(): JSX.Element {
    return (
        <div>
            <PageHeader
                page={{
                    path: "/docs/configuration",
                    title: 'guide "Configuration"',
                }}
            >
                <SiteText
                    id="configuration"
                    as="heading"
                    data-quick-link="true"
                >
                    Configuration
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    &quot;linen.config.json&quot; drives every CLI command. It
                    stores the component folder, framework, import alias,
                    stylesheet, and registry endpoint. &quot;pnpm dlx
                    linen-ui@latest init&quot; writes it.
                </SiteText>
            </PageHeader>

            <SiteText
                id="file"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Default file
            </SiteText>
            <CodeBlock
                label="Default file"
                code={configurationData}
                language="json"
                controls={false}
                className="mbs-3"
            />
            <SiteText className="mbs-3 text-muted-foreground">
                This is the file of a Next.js project with a &quot;src&quot;
                folder. In a Vite project &quot;framework&quot; is
                &quot;vite&quot; and &quot;css&quot; is
                &quot;src/index.css&quot;. The command fills in the paths it
                finds in your project.
            </SiteText>

            <SectionPattern place={1} />
            <SiteText
                id="schema"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Schema
            </SiteText>
            <FramedTable className="mbs-3">
                <TableHeader>
                    <TableRow>
                        <TableHead>Key</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Example</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow>
                        <TableCell>&quot;$schema&quot;</TableCell>
                        <TableCell>
                            Lets your editor check and complete the file.
                        </TableCell>
                        <TableCell>
                            &quot;https://registry.linen-ui.com/linen-config.schema.json&quot;
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell>&quot;framework&quot;</TableCell>
                        <TableCell>
                            What the project is: &quot;next&quot;,
                            &quot;vite&quot;, or &quot;package&quot; for a
                            shared package of a monorepo.
                        </TableCell>
                        <TableCell>&quot;next&quot;</TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell>&quot;typescript&quot;</TableCell>
                        <TableCell>
                            Copies TypeScript files when true, and JavaScript
                            files when false.
                        </TableCell>
                        <TableCell>true</TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell>&quot;components&quot;</TableCell>
                        <TableCell>
                            Relative path where the CLI writes components.
                        </TableCell>
                        <TableCell>&quot;src/components/ui&quot;</TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell>&quot;alias&quot;</TableCell>
                        <TableCell>The import path of that folder.</TableCell>
                        <TableCell>&quot;@/components/ui&quot;</TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell>&quot;css&quot;</TableCell>
                        <TableCell>
                            Your global stylesheet, which holds the theme.
                        </TableCell>
                        <TableCell>&quot;src/app/globals.css&quot;</TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell>&quot;registry&quot;</TableCell>
                        <TableCell>
                            Where the components come from. It is the official
                            registry unless you change it.
                        </TableCell>
                        <TableCell>
                            &quot;https://registry.linen-ui.com&quot;
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell>&quot;shared&quot;</TableCell>
                        <TableCell>
                            In a monorepo, the package that holds the
                            components. Replaces &quot;components&quot; and
                            &quot;alias&quot;.
                        </TableCell>
                        <TableCell>&quot;../../packages/ui&quot;</TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell>&quot;installed&quot;</TableCell>
                        <TableCell>
                            The record of the components you copied. The CLI
                            writes it, so do not edit it.
                        </TableCell>
                        <TableCell>{"{}"}</TableCell>
                    </TableRow>
                </TableBody>
            </FramedTable>

            <SiteText
                id="installed"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                After adding a component
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                &quot;add button&quot; records the component in
                &quot;installed&quot;. The hash is a fingerprint of the files.
                With it, &quot;update&quot; and &quot;remove&quot; never touch a
                component you edited, unless you use &quot;--overwrite&quot;.
            </SiteText>
            <CodeBlock
                label="After adding a component"
                code={installedData}
                language="json"
                controls={false}
                className="mbs-3"
            />
            <SiteText className="mbs-3">
                The CLI also writes two files in the component folder, and keeps
                them up to date. Do not edit them.
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    <TextFormat>catalog.ts:</TextFormat> The definitions of your
                    components, for an AI agent.
                </ListItem>
                <ListItem>
                    <TextFormat>components.ts:</TextFormat> The component that
                    draws each part of a page an agent makes.
                </ListItem>
            </List>

            <SiteText
                id="monorepo"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Monorepo
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                Several apps can share one package of components. Run &quot;init
                --package&quot; in the shared package first. It has no
                stylesheet of its own.
            </SiteText>
            <CodeBlock
                label="File of the shared package"
                code={sharedPackageData}
                language="json"
                controls={false}
                className="mbs-3"
            />
            <SiteText className="mbs-3 text-muted-foreground">
                Then run &quot;init --shared ../../packages/ui&quot; in each
                app. After that, &quot;add&quot; in an app copies into the
                shared package.
            </SiteText>
            <CodeBlock
                label="File of an app"
                code={sharedAppData}
                language="json"
                controls={false}
                className="mbs-3"
            />

            <SectionPattern place={2} />
            <SiteText
                id="managing"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Managing configuration
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    <TextFormat>Edit by hand:</TextFormat> Change a value in the
                    file and every later command uses it. Paths are relative to
                    the root of the project.
                </ListItem>
                <ListItem>
                    <TextFormat>pnpm dlx linen-ui@latest doctor:</TextFormat>{" "}
                    Checks the file, the stylesheet and the copied components,
                    and says what to fix.
                </ListItem>
                <ListItem>
                    <TextFormat>pnpm dlx linen-ui@latest --help:</TextFormat>{" "}
                    Shows all the available CLI commands and the help
                    information.
                </ListItem>
            </List>
        </div>
    );
}
