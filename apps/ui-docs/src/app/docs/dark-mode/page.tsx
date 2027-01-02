import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { loadCode } from "@/app/docs/_utils/load-code.util";

import { PageHeader } from "../_components/PageHeader";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { CodeBlock } from "@/components/ui/code-block";
import { List, ListItem } from "@/components/ui/list";
import { Example } from "../elements/[name]/_components/Example";
import { DarkModeDemo } from "./_components/DarkModeDemo";
import { SectionPattern } from "../_components/PagePattern";

const START_SCRIPT = `<script>
    const saved = localStorage.getItem("theme");
    const system = matchMedia("(prefers-color-scheme: dark)").matches;
    if (saved === "dark" || (saved === null && system)) {
        document.documentElement.classList.add("dark");
    }
</script>`;

/** Lines of a list, because the formatter joins those of one HTML text. */
const OWN_CLASSES = [
    `<!-- The names of the theme change by themselves. -->`,
    `<div class="bg-background text-foreground">…</div>`,
    ``,
    `<!-- For anything else, say what it is in the dark. -->`,
    `<img class="opacity-100 dark:opacity-80" src="…" alt="…" />`,
].join("\n");

export const metadata = createMetadata(
    "Dark Mode",
    "Turn dark mode on, remember the choice, and follow the system of the reader.",
);

/** Renders the page about light and dark. */
export default function DarkModePage(): JSX.Element {
    return (
        <div>
            <PageHeader
                page={{ path: "/docs/dark-mode", title: 'guide "Dark Mode"' }}
            >
                <SiteText id="dark-mode" as="heading" data-quick-link="true">
                    Dark Mode
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    The theme has a set of colors for light and one for dark.
                    Put the class &quot;dark&quot; on the &quot;html&quot;
                    element, and every component changes.
                </SiteText>
            </PageHeader>

            <div
                id="button"
                data-quick-link="true"
                className="mbs-12 laptop:mbs-16"
            >
                <Example
                    title="A button to change it"
                    level={2}
                    code={loadCode("src/app/docs/dark-mode/_components/DarkModeDemo.tsx")}
                >
                    <DarkModeDemo />
                </Example>
            </div>

            <SectionPattern place={1} />
            <SiteText
                id="remember"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Remember the choice
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                Put this in the &quot;head&quot; of your page. It runs before
                anything is drawn, so a reader in the dark never sees a white
                flash. Without a saved choice it follows the system.
            </SiteText>
            <CodeBlock
                label="Remember the choice"
                code={START_SCRIPT}
                language="html"
                controls="copy"
                className="mbs-3"
            />
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    The button above saves the choice under the same name,
                    &quot;theme&quot;.
                </ListItem>
                <ListItem>
                    If your framework draws the page on the server, tell it that
                    the class of &quot;html&quot; can differ, so it does not
                    warn you.
                </ListItem>
            </List>

            <SiteText
                id="your-own-parts"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Your own parts
            </SiteText>
            <CodeBlock
                label="Your own parts"
                code={OWN_CLASSES}
                language="html"
                controls="copy"
                className="mbs-3"
            />
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    Use the colors of the theme, such as
                    &quot;bg-background&quot; and
                    &quot;text-muted-foreground&quot;. They need no second class
                    for the dark.
                </ListItem>
                <ListItem>
                    Put &quot;dark&quot; on one part to keep it dark on a light
                    page. Give that part &quot;bg-background&quot; and
                    &quot;text-foreground&quot; too.
                </ListItem>
                <ListItem>
                    Scrollbars and the fields of the browser follow along, since
                    the theme sets &quot;color-scheme&quot;.
                </ListItem>
            </List>

            <SiteText
                id="change-the-colors"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Change the colors
            </SiteText>
            <SiteText className="mbs-3 text-muted-foreground">
                The dark colors are under &quot;.dark&quot; in your global
                stylesheet. The{" "}
                <SiteLink href="/docs/theme">Theme Builder</SiteLink> makes both
                sets for you.
            </SiteText>
        </div>
    );
}
