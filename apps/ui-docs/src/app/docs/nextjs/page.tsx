import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { getLibraryCommands } from "@/app/docs/_utils/package-commands.util";

import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { CodeBlock } from "@/components/ui/code-block";
import { List, ListItem } from "@/components/ui/list";
import { Guide, GuideSection, GuideText } from "../_components/Guide";

export const metadata = createMetadata(
    "Next.js",
    "Set up linen-ui in a Next.js project with the App Router, step by step.",
);

const FONT = `import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={inter.variable} suppressHydrationWarning>
            <body>{children}</body>
        </html>
    );
}`;

const FONT_CSS = `@theme inline {
    --font-sans: var(--font-inter), sans-serif;
}`;

const USE = `import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function Page() {
    return (
        <main className="flex items-center gap-3 p-8">
            <Badge variant="success-light">Ready</Badge>
            <Button asChild>
                <a href="/docs">Read the docs</a>
            </Button>
        </main>
    );
}`;

const PRESS = `"use client";

import { Button } from "@/components/ui/button";

export function SaveButton() {
    return <Button onClick={() => console.log("Saved")}>Save</Button>;
}`;

/** Renders the guide for a Next.js project. */
export default function NextjsPage(): JSX.Element {
    return (
        <Guide
            name="nextjs"
            title="Next.js"
            intro="From an empty folder to your first component. For a project you already have, start at step two."
        >
            <GuideSection id="create" title="1. Create a project">
                <GuideText>
                    Choose TypeScript, Tailwind CSS and the App Router when it
                    asks.
                </GuideText>
                <CommandTabs
                    label="Command that creates the project"
                    commands={{
                        pnpm: "pnpm create next-app@latest my-app",
                        npm: "npx create-next-app@latest my-app",
                        yarn: "yarn create next-app my-app",
                        bun: "bun create next-app my-app",
                    }}
                />
            </GuideSection>

            <GuideSection id="set-up" title="2. Set the library up">
                <GuideText>
                    Run this in the folder of the project. It checks the project
                    first, and changes nothing when something is missing.
                </GuideText>
                <CommandTabs
                    label="Command that sets the library up"
                    commands={getLibraryCommands("init")}
                />
                <GuideText>
                    The theme goes to the end of your global stylesheet. If the
                    starter set its own &quot;--background&quot; and
                    &quot;--foreground&quot; there, the theme wins, so you can
                    delete those lines. Delete its &quot;body&quot; rule too: it
                    sets the font to Arial, over the one you choose.
                </GuideText>
            </GuideSection>

            <GuideSection id="add" title="3. Add and use components">
                <CommandTabs
                    label="Command that adds the components"
                    commands={getLibraryCommands("add button badge")}
                />
                <CodeBlock
                    label="Use the components"
                    code={USE}
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="server-and-client" title="Server and client">
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        A Server Component can draw any component. Each file
                        that needs the browser says &quot;use client&quot;
                        itself.
                    </ListItem>
                    <ListItem>
                        A Server Component cannot give one a function, such as
                        &quot;onClick&quot;. Put that part in a file of your own
                        that starts with &quot;use client&quot;.
                    </ListItem>
                    <ListItem>
                        With Cache Components, which a new project has on, a
                        part that reads the time while it is drawn, such as
                        &quot;Date.now()&quot;, needs a &quot;Suspense&quot; of
                        React around it.
                    </ListItem>
                </List>
                <CodeBlock
                    label="Button in a Client Component"
                    code={PRESS}
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="font" title="Your font">
                <GuideText>
                    The theme names no font. Load one in your layout, then name
                    it in your global stylesheet.
                </GuideText>
                <CodeBlock
                    label="Font in the layout"
                    code={FONT}
                    className="mbs-3"
                />
                <CodeBlock
                    label="Font in the global stylesheet"
                    code={FONT_CSS}
                    language="css"
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="next" title="What to read next">
                <GuideText>
                    <SiteLink href="/docs/dark-mode">Dark Mode</SiteLink> adds a
                    button for the theme, and{" "}
                    <SiteLink href="/docs/theme">Theme Builder</SiteLink> makes
                    the colors yours.
                </GuideText>
            </GuideSection>
        </Guide>
    );
}
