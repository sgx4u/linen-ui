import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { getLibraryCommands } from "@/app/docs/_utils/package-commands.util";

import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { CodeBlock } from "@/components/ui/code-block";
import { List, ListItem } from "@/components/ui/list";
import {
    Guide,
    GuideSection,
    GuideTable,
    GuideText,
} from "../_components/Guide";

export const metadata = createMetadata(
    "Moving from shadcn/ui",
    "Move a project from shadcn/ui to linen-ui one component at a time: names, props and colors that differ.",
);

const BEFORE = `import { Button } from "@/components/ui/button";

<Button variant="destructive" onClick={remove}>
    Delete
</Button>;`;

const AFTER = `import { Button } from "@/components/linen/button";

<Button variant="danger" onClick={remove}>
    Delete
</Button>;`;

/** The props that have another name or value. */
const PROPS = [
    ["Button, Badge", 'variant="default"', 'variant="primary", the default'],
    ["Button, Badge", 'variant="destructive"', 'variant="danger"'],
    ["Button", 'size="default"', 'size="md", the default'],
    ["Alert", 'variant="destructive"', 'status="danger"'],
];

/** The colors that have another name. */
const COLORS = [
    ["--destructive", "--danger"],
    ["--accent", "--muted-light or --muted-accent"],
    ["--secondary, a quiet gray", "--muted-light"],
    ["--primary", "--primary"],
    ["--background, --foreground", "The same names"],
];

/** Renders the guide for a project that has shadcn/ui. */
export default function FromShadcnPage(): JSX.Element {
    return (
        <Guide
            name="from-shadcn"
            title="Moving from shadcn/ui"
            intro="Both libraries copy the code into your project, so much will feel the same. You do not have to move everything at once: keep both side by side, and change one screen at a time."
        >
            <GuideSection id="side-by-side" title="Keep both side by side">
                <GuideText>
                    Give the new components a folder of their own. Two files
                    with one name in the same folder would hide each other.
                </GuideText>
                <CommandTabs
                    label="Command that sets the library up in its own folder"
                    commands={getLibraryCommands("init --components src/components/linen")}
                />
                <GuideText>
                    Without a &quot;src&quot; folder, use
                    &quot;components/linen&quot;.
                </GuideText>
                <GuideText>
                    The theme goes to the end of your global stylesheet, and its
                    colors win over the same names above it. Look at your old
                    screens after this step, and commit your work before it.
                </GuideText>
            </GuideSection>

            <GuideSection id="one-by-one" title="Move one component">
                <CommandTabs
                    label="Command that adds the button"
                    commands={getLibraryCommands("add button")}
                />
                <GuideText>Before:</GuideText>
                <CodeBlock label="Before" code={BEFORE} className="mbs-3" />
                <GuideText>After:</GuideText>
                <CodeBlock label="After" code={AFTER} className="mbs-3" />
            </GuideSection>

            <GuideSection id="props" title="Props with another name">
                <GuideTable
                    label="Props with another name"
                    head={["Component", "shadcn/ui", "linen-ui"]}
                    rows={PROPS}
                />
                <GuideText>
                    &quot;onCheckedChange&quot; and &quot;onOpenChange&quot;
                    work the same way, and so do &quot;asChild&quot; and
                    &quot;onValueChange&quot; in most components. Many parts
                    have the same names too, such as DialogTrigger and
                    DialogContent. These differ:
                </GuideText>
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        &quot;onValueChange&quot; of an Accordion and a
                        ToggleGroup always gives a list of texts, also when only
                        one can be open or pressed. That of a Slider gives a
                        number, or a pair of numbers for a range.
                    </ListItem>
                    <ListItem>
                        Badge, CollapsibleTrigger and ContextMenuTrigger have no
                        &quot;asChild&quot;. A HoverCardTrigger is always its
                        child, so leave &quot;asChild&quot; out.
                    </ListItem>
                    <ListItem>
                        A Sheet and a Drawer have no trigger of their own. Use
                        DialogTrigger.
                    </ListItem>
                    <ListItem>
                        A Dialog has no DialogHeader or DialogFooter. Use an
                        element of your own.
                    </ListItem>
                    <ListItem>
                        TabsList, TabsTrigger and TabsContent are TabList, Tab
                        and TabPanel.
                    </ListItem>
                    <ListItem>
                        A Card has no CardHeader. Use an element of your own.
                    </ListItem>
                    <ListItem>
                        A Tooltip needs no TooltipProvider, and its trigger is
                        always its child, so leave &quot;asChild&quot; out.
                    </ListItem>
                    <ListItem>
                        DropdownMenuSub takes a &quot;label&quot; and draws its
                        own trigger and content.
                    </ListItem>
                </List>
                <GuideText>
                    For every other prop, read the API Reference of the
                    component.
                </GuideText>
            </GuideSection>

            <GuideSection id="colors" title="Colors with another name">
                <GuideTable
                    label="Colors with another name"
                    head={["shadcn/ui", "linen-ui"]}
                    rows={COLORS}
                />
                <GuideText>
                    Here &quot;secondary&quot; is a second brand color and not a
                    gray, so look at it first. The{" "}
                    <SiteLink href="/docs/theme">Theme Builder</SiteLink> helps
                    you find your colors again.
                </GuideText>
            </GuideSection>

            <GuideSection id="finish" title="Finish the move">
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        &quot;cn&quot; comes from &quot;linen-ui&quot;, so
                        &quot;lib/utils&quot; can go when nothing uses it.
                    </ListItem>
                    <ListItem>
                        Delete the old components, &quot;components.json&quot;
                        and the packages only they used.
                    </ListItem>
                    <ListItem>
                        An AI coding tool can do much of this. Connect it as{" "}
                        <SiteLink href="/docs/ai-tools">AI Tools</SiteLink>{" "}
                        shows, and give it this page as Markdown.
                    </ListItem>
                </List>
            </GuideSection>
        </Guide>
    );
}
