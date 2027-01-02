import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { MCP_FILES, MCP_TOOLS } from "./_data/ai-tools.data";

import { PageHeader } from "../_components/PageHeader";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { CodeBlock } from "@/components/ui/code-block";
import { CodeBlockModule } from "@/components/ui/code-block-module";
import { List, ListItem } from "@/components/ui/list";
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { FramedTable } from "../_components/FramedTable";
import { SectionPattern } from "../_components/PagePattern";

export const metadata = createMetadata(
    "AI Tools",
    "Give your AI coding tool the components, their props and the commands of linen-ui.",
);

/** Renders the page about working with an AI coding tool. */
export default function AiToolsPage(): JSX.Element {
    return (
        <div>
            <PageHeader
                page={{ path: "/docs/ai-tools", title: 'guide "AI Tools"' }}
            >
                <SiteText id="ai-tools" as="heading" data-quick-link="true">
                    AI Tools
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    An AI coding tool writes better code when it can read the
                    components it works with. There are four ways to give it
                    that. Each works alone, and they work well together.
                </SiteText>
            </PageHeader>

            <SiteText
                id="mcp-server"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                MCP server
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                The command has a server that AI tools talk to. Your tool can
                search the components, read their props and add them, without
                leaving the chat. It runs on your computer.
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                Claude Code takes a command. Cursor reads
                &quot;.cursor/mcp.json&quot; in your project, VS Code reads
                &quot;.vscode/mcp.json&quot;, and Codex reads
                &quot;~/.codex/config.toml&quot;.
            </SiteText>
            <CodeBlockModule
                filesLabel="AI coding tool"
                files={MCP_FILES.map((file) => ({ ...file, icon: null }))}
                codeProps={{ controls: "copy", defaultWrapped: true }}
                className="mbs-3"
            />
            <SiteText className="mbs-3 text-muted-foreground">
                If your tool cannot start &quot;npx&quot; on Windows, use
                &quot;cmd&quot; as the command and put &quot;/c&quot; and
                &quot;npx&quot; before the other words.
            </SiteText>

            <SiteText className="mbs-6">
                Then ask for what you need, such as &quot;Add a date picker to
                the booking form&quot;. These are the tools it gets:
            </SiteText>
            <FramedTable className="mbs-3">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-56">Tool</TableHead>
                        <TableHead>What it does</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {MCP_TOOLS.map((tool) => (
                        <TableRow key={tool.name}>
                            <TableCell>{tool.name}</TableCell>
                            <TableCell>{tool.description}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </FramedTable>

            <SiteText
                id="skill"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Skill
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                A skill teaches your tool how to work with the library: look for
                a component first, read its props, and use the colors of the
                theme. Many tools read the same skill file.
            </SiteText>
            <CodeBlock
                label="Command that adds the skill"
                code="npx skills add sgx4u/linen-ui"
                language="bash"
                controls="copy"
                className="mbs-3"
            />

            <SectionPattern place={1} />
            <SiteText
                id="pages-as-text"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Pages as text
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    <SiteLink href="/llms.txt">llms.txt</SiteLink> lists every
                    page, with a short description of each component, so a tool
                    finds the right one.
                </ListItem>
                <ListItem>
                    <SiteLink href="/llms-full.txt">llms-full.txt</SiteLink> has
                    every guide and component in one file.
                </ListItem>
                <ListItem>
                    Every guide and component page has a copy in Markdown. Add
                    &quot;.md&quot; to its address, such as{" "}
                    <SiteLink href="/docs/elements/button.md">
                        button.md
                    </SiteLink>
                    .
                </ListItem>
                <ListItem>
                    &quot;Copy page&quot; at the top of a page copies the same
                    text, ready to paste into a chat.
                </ListItem>
            </List>

            <SiteText
                id="terminal"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                In the terminal
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                Tools that run commands need no setup. Every command but
                &quot;mcp&quot; takes &quot;--json&quot; and prints one JSON
                object.
            </SiteText>
            <CodeBlock
                label="Commands in the terminal"
                code={`npx linen-ui@latest search date
npx linen-ui@latest docs calendar
npx linen-ui@latest add calendar --json`}
                language="bash"
                controls="copy"
                className="mbs-3"
            />
        </div>
    );
}
