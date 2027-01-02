import type { JSX } from "react";

import { createMetadata } from "@/app/seo";

import { SiteLink } from "@/app/_components/site/SiteLink";
import { CodeBlock } from "@/components/ui/code-block";
import { List, ListItem } from "@/components/ui/list";
import { Guide, GuideSection, GuideText } from "../_components/Guide";

export const metadata = createMetadata(
    "FAQ",
    "Answers to common questions about linen-ui, and what to do when something does not work.",
);

const DOCTOR = `npx linen-ui@latest doctor`;

const SOURCE = `@import "tailwindcss";
@source "../../../../packages/ui/src/components/ui";`;

/** Renders the common questions and problems. */
export default function FaqPage(): JSX.Element {
    return (
        <Guide
            name="faq"
            title="FAQ"
            intro="Short answers to common questions, and what to do when something does not work."
        >
            <GuideSection id="edit" title="Can I change the code?">
                <GuideText>
                    Yes. The files are in your project and they are yours. The
                    command knows which ones you changed and does not replace
                    them unless you add &quot;--overwrite&quot;. A change your
                    formatter makes counts too, so leave
                    &quot;components/ui&quot; out of it, for example in
                    &quot;.prettierignore&quot;, to keep getting updates.
                </GuideText>
            </GuideSection>

            <GuideSection id="update" title="How do I get updates?">
                <GuideText>
                    Run &quot;update&quot;. When there is a newer version, it
                    asks if you want to upgrade, and so does &quot;add&quot;.
                    With a yes, you get the new package and the new version of
                    every component you did not edit. It asks about each one you
                    edited, and nothing changes without a yes.
                </GuideText>
            </GuideSection>

            <GuideSection
                id="without-tailwind"
                title="Can I use it without Tailwind CSS?"
            >
                <GuideText>
                    No. The look of every component is made of Tailwind CSS 4.3
                    classes.
                </GuideText>
            </GuideSection>

            <GuideSection
                id="javascript"
                title="Does it work without TypeScript?"
            >
                <GuideText>
                    Yes. In a project with a &quot;jsconfig.json&quot; and no
                    &quot;tsconfig.json&quot;, you get JavaScript files.
                </GuideText>
            </GuideSection>

            <GuideSection id="size" title="How much does it add to my app?">
                <GuideText>
                    Only the components you add. Nothing is loaded for the
                    others, because they are not in your project.
                </GuideText>
            </GuideSection>

            <GuideSection
                id="other-servers"
                title="Does it load anything from another server?"
            >
                <GuideText>
                    Only the components that show code do: they load the font
                    Fira Code from Google Fonts. Put &quot;--code-font:
                    monospace;&quot; under &quot;:root&quot; in your global
                    stylesheet, or name another font there, and nothing comes
                    from Google. If you keep Fira Code and your site has a
                    content security policy, allow
                    &quot;https://fonts.gstatic.com&quot; in
                    &quot;font-src&quot;.
                </GuideText>
            </GuideSection>

            <GuideSection id="problems" title="Something does not work">
                <GuideText>
                    Start with this command. It checks your project, your
                    stylesheet and your components, says what to fix, and
                    changes nothing.
                </GuideText>
                <CodeBlock
                    label="Command that checks the project"
                    code={DOCTOR}
                    language="bash"
                    controls="copy"
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="no-styles" title="Components have no styles">
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        Check that your layout imports the stylesheet named
                        &quot;css&quot; in &quot;linen.config.json&quot;.
                    </ListItem>
                    <ListItem>
                        In a monorepo, Tailwind CSS has to look in the shared
                        package. &quot;init --shared&quot; adds the line for it.
                        By hand it looks like this, with your own path:
                    </ListItem>
                </List>
                <CodeBlock
                    label="Shared package in the stylesheet"
                    code={SOURCE}
                    language="css"
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="import" title="An import is not found">
                <GuideText>
                    The alias &quot;@/&quot; has to be in your
                    &quot;tsconfig.json&quot;, or in &quot;jsconfig.json&quot;
                    without TypeScript. A Vite project can have it in
                    &quot;tsconfig.app.json&quot;, and needs it in
                    &quot;vite.config.ts&quot; too. The{" "}
                    <SiteLink href="/docs/vite">Vite</SiteLink> guide shows
                    both.
                </GuideText>
            </GuideSection>

            <GuideSection id="dark" title="Dark mode does not turn on">
                <GuideText>
                    The class &quot;dark&quot; has to be on the &quot;html&quot;
                    element. The setting of the device alone changes nothing.{" "}
                    <SiteLink href="/docs/dark-mode">Dark Mode</SiteLink> has a
                    script that connects the two.
                </GuideText>
            </GuideSection>

            <GuideSection
                id="function-prop"
                title="Next.js says a function cannot be passed"
            >
                <GuideText>
                    A Server Component gave a function such as
                    &quot;onClick&quot; to a component. Move that part to a file
                    that starts with &quot;use client&quot;.
                </GuideText>
            </GuideSection>

            <GuideSection
                id="unstable-value"
                title="Next.js says a value is unstable"
            >
                <GuideText>
                    The part reads the time while it is drawn, as a few examples
                    for dates and times do with &quot;Date.now()&quot; or
                    &quot;new Date()&quot;. With Cache Components, which a new
                    project has on, put it inside &quot;Suspense&quot; of React.
                </GuideText>
            </GuideSection>

            <GuideSection id="more-help" title="Still stuck?">
                <GuideText>
                    <SiteLink href="/docs/contributing">Contributing</SiteLink>{" "}
                    says how to report a problem.
                </GuideText>
            </GuideSection>
        </Guide>
    );
}
