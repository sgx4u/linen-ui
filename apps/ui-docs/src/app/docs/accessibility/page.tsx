import type { JSX } from "react";

import { createMetadata } from "@/app/seo";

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
    "Accessibility",
    "What the components of linen-ui do for keyboards and screen readers, and what is left for you.",
);

const NAMES = `<Button size="icon" aria-label="Search">
    <SearchIcon aria-hidden="true" />
</Button>

<Image src="/cover.jpg" alt="A lake at sunrise" />

<TabList label="Settings">…</TabList>`;

const KEYS = [
    ["Tab, Shift + Tab", "Goes to the next or the previous control"],
    ["Enter, Space", "Presses the control"],
    ["Arrow keys", "Move inside a menu, a list, tabs or a slider"],
    ["Home, End", "Go to the first or the last item"],
    ["Escape", "Closes what is open and goes back to its button"],
];

/** Renders the guide about accessibility. */
export default function AccessibilityPage(): JSX.Element {
    return (
        <Guide
            name="accessibility"
            title="Accessibility"
            intro="People use your app with a keyboard, a screen reader, a finger or large text. The components do most of that work. This page says what they do, and what only you can do."
        >
            <GuideSection id="built-in" title="What you get">
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        The right role and state for a screen reader, such as
                        whether a menu is open.
                    </ListItem>
                    <ListItem>
                        Focus that moves into a dialog, stays there, and goes
                        back to the button that opened it.
                    </ListItem>
                    <ListItem>
                        An outline around the control with focus, for people who
                        use the keyboard.
                    </ListItem>
                    <ListItem>
                        Less movement when the reader asks their device for it.
                    </ListItem>
                    <ListItem>
                        Layouts that turn around for languages written from
                        right to left.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="keys" title="The keys">
                <GuideText>
                    Most components share these. The page of each one lists its
                    own keys under Accessibility.
                </GuideText>
                <GuideTable
                    label="Common keys"
                    head={["Key", "What it does"]}
                    rows={KEYS}
                />
            </GuideSection>

            <GuideSection id="your-part" title="What is left for you">
                <GuideText>
                    A component cannot know what your content means. Give it the
                    words:
                </GuideText>
                <CodeBlock code={NAMES} className="mbs-3" />
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        Name every button that has only an icon with
                        &quot;aria-label&quot;.
                    </ListItem>
                    <ListItem>
                        Describe a picture in &quot;alt&quot;. Leave it empty
                        when the picture is only decoration.
                    </ListItem>
                    <ListItem>
                        Put each form control in a{" "}
                        <SiteLink href="/docs/elements/field">Field</SiteLink>,
                        so its label and its error are read with it.
                    </ListItem>
                    <ListItem>
                        Use one main heading on a page, and do not skip a level
                        under it.
                    </ListItem>
                    <ListItem>
                        Check the contrast when you change colors. Text needs at
                        least 4.5 to 1 against what is behind it.
                    </ListItem>
                    <ListItem>
                        Do not say something with color alone. Add a word or an
                        icon.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="check" title="Check your page">
                <List as="ol" className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        Put the mouse away and do one whole task with the
                        keyboard.
                    </ListItem>
                    <ListItem>
                        Zoom to 200 percent. Nothing should be cut off.
                    </ListItem>
                    <ListItem>
                        Turn on the screen reader of your device and listen to
                        one form.
                    </ListItem>
                    <ListItem>
                        Run a checker such as axe. It finds missing names and
                        low contrast, but not everything.
                    </ListItem>
                </List>
            </GuideSection>
        </Guide>
    );
}
