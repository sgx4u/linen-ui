import type { JSX, ReactNode } from "react";

import { createMetadata } from "@/app/seo";
import { loadCode } from "@/app/docs/_utils/load-code.util";
import { URLS } from "@/constants/url.constant";

import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { CodeBlock } from "@/components/ui/code-block";
import { List, ListItem } from "@/components/ui/list";
import {
    Guide,
    GuideSection,
    GuideTable,
    GuideText,
} from "../_components/Guide";
import { Demo } from "../elements/_data/Demo";
import { Example } from "../elements/[name]/_components/Example";
import { EffectsPlayground } from "./_components/EffectsPlayground";
import { OwnEffectDemo } from "./_components/OwnEffectDemo";
import { SpeedDemo } from "./_components/SpeedDemo";

export const metadata = createMetadata(
    "Motion and Effects",
    "Try every effect of linen-ui, learn the speeds of the theme, and keep it calm for people who ask for less motion.",
);

/** The demos of the effects that are not on a Button. */
const EXAMPLES = [
    {
        title: "Light on a card",
        element: "card",
        file: "CardEffectsDemo.tsx",
    },
    {
        title: "A value that leans",
        element: "slider",
        file: "SliderEffectsDemo.tsx",
    },
    {
        title: "Items one after another",
        element: "dropdown-menu",
        file: "DropdownMenuEffectsDemo.tsx",
    },
    {
        title: "A field that springs open",
        element: "input",
        file: "InputSearchExpandDemo.tsx",
    },
];

/** Renders a link to the page of an element. */
function toElement(slug: string, title: string): ReactNode {
    return (
        <SiteLink href={`${URLS.DOCS}/elements/${slug}`} className="text-sm">
            {title}
        </SiteLink>
    );
}

const EFFECTS = [
    ["ripple", "Button", "A wave runs out from the place of the press"],
    [
        "shine",
        "Button",
        "A glint of light runs over it as the pointer comes in",
    ],
    ["glow", "Button", "A light follows the pointer"],
    ["magnet", "Button", "It is pulled a little towards the mouse"],
    ["squish", "Button", "It is pressed in, and springs back"],
    ["confetti", "Button", "Paper bursts up from the place of the press"],
    [
        "spotlight",
        "Card",
        "A soft light follows the pointer, on the border too",
    ],
    ["beam", "Card", "A short light runs around the border"],
    [
        "tilt",
        "Slider with showValue",
        "The value over the thumb leans back as it moves",
    ],
    [
        "stagger",
        "DropdownMenuContent, ContextMenuContent, SelectContent",
        "The items come in one after another",
    ],
    ["bounce", "SearchExpand", "It goes a little too far, and settles"],
];

/** The effect classes of the theme, each on something it is made for. */
const CLASSES: Array<{ name: string; text: string; sample: ReactNode }> = [
    {
        name: "shimmer",
        text: "Words that are still being made.",
        sample: (
            <span className="w-fit shimmer font-medium">
                Making your theme…
            </span>
        ),
    },
    {
        name: "shimmer-box",
        text: "A box that waits for its content.",
        sample: <span className="h-12 w-full shimmer-box rounded-md" />,
    },
    {
        name: "heartbeat",
        text: "A dot for what is live. It takes the text color.",
        sample: (
            <span className="size-3 heartbeat rounded-full bg-success text-success-dark" />
        ),
    },
    {
        name: "glass",
        text: "A frosted box over a picture.",
        sample: (
            <span
                className="flex size-full items-center justify-center rounded-md bg-cover bg-center"
                style={{
                    backgroundImage: `url(${URLS.IMAGE_URLS.NATURE}/130.webp)`,
                }}
            >
                <span className="rounded-md glass px-3 py-1.5 text-sm font-medium">
                    Glass
                </span>
            </span>
        ),
    },
    {
        name: "shadow-soft",
        text: "A soft glow, the same on every side.",
        sample: <span className="h-12 w-24 rounded-md bg-card shadow-soft" />,
    },
];

const MOVING = [
    [toElement("reveal", "Reveal"), "Brings content in as it is scrolled to"],
    [
        toElement("text-animate", "Text Animate"),
        "Types, fades or changes words",
    ],
    [
        toElement("number-ticker", "Number Ticker"),
        "Rolls the digits to a new value",
    ],
    [toElement("marquee", "Marquee"), "Keeps a row of content moving"],
    [
        toElement("background", "Background"),
        "Moves soft colors behind a section",
    ],
    [
        toElement("smooth-scroll", "Smooth Scroll"),
        "Lets the mouse wheel glide to a stop",
    ],
    [toElement("sortable", "Sortable"), "Slides the items to their new place"],
];

const SPEEDS = [
    ["duration-fast", "150ms", "A color or another small change"],
    ["duration-normal", "200ms", "What opens and closes"],
    ["duration-slow", "300ms", "What crosses a longer way, such as a Sheet"],
    ["ease-appear", "Curve", "What grows or fades in"],
    ["ease-slide", "Curve", "What moves from one place to another"],
    ["ease-spring", "Curve", "What goes a little too far, and settles"],
];

const CHANGE_SPEED = `@theme {
    --transition-duration-fast: 100ms;
    --transition-duration-normal: 150ms;
    --transition-duration-slow: 250ms;
}`;

const LESS_MOTION = `<div className="transition-transform hover:-translate-y-1 motion-reduce:transition-none">
    Your card
</div>`;

/** Renders the guide about what moves. */
export default function MotionPage(): JSX.Element {
    return (
        <Guide
            name="motion"
            title="Motion and Effects"
            intro="Motion shows what changed and where it came from. The components do that from the start. On top of it there are effects you turn on by name, and a few classes for your own elements."
        >
            <GuideSection id="try" title="Try the effects">
                <GuideText>
                    These are the effects of a Button. Turn on one or a few, and
                    take the code.
                </GuideText>
                <EffectsPlayground />
            </GuideSection>

            <GuideSection id="effects" title="Every effect">
                <GuideText>
                    Put the name in &quot;effects&quot; of the component. The
                    effect comes with the component, so there is nothing to
                    install.
                </GuideText>
                <GuideTable
                    label="Effects"
                    head={["Name", "Works on", "What it does"]}
                    rows={EFFECTS}
                />
            </GuideSection>

            <section id="other-components" data-quick-link="true">
                <SiteText as="title" className="mbs-12 laptop:mbs-16">
                    On other components
                </SiteText>
                <div>
                    {EXAMPLES.map(({ title, element, file }) => (
                        <Example
                            key={title}
                            title={title}
                            code={loadCode(
                                `src/app/docs/elements/_data/${element}/${file}`,
                            )}
                            demo={{ element, file }}
                        >
                            <Demo element={element} file={file} />
                        </Example>
                    ))}
                </div>
            </section>

            <section id="your-own" data-quick-link="true">
                <SiteText as="title" className="mbs-12 laptop:mbs-16">
                    On your own element
                </SiteText>
                <GuideText>
                    Each effect is also a function on its own. Give the ones you
                    want to &quot;useEffects&quot;, and put the ref it returns
                    on your element.
                </GuideText>
                <div className="mbs-3">
                    <Example
                        title="A plain box"
                        code={loadCode("src/app/docs/motion/_components/OwnEffectDemo.tsx")}
                    >
                        <OwnEffectDemo />
                    </Example>
                </div>
            </section>

            <GuideSection id="classes" title="Effect classes">
                <GuideText>
                    The theme has these as classes. They work on any element, in
                    light and in dark.
                </GuideText>
                <ul className="mbs-4 grid gap-4 mobile:grid-cols-2 laptop:grid-cols-3">
                    {CLASSES.map(({ name, text, sample }) => (
                        <li
                            key={name}
                            className="overflow-hidden rounded-xl border bg-background"
                        >
                            <div className="flex h-32 items-center justify-center p-4">
                                {sample}
                            </div>
                            <div className="border-t p-4">
                                <SiteText className="font-mono text-sm font-semibold">
                                    {name}
                                </SiteText>
                                <SiteText
                                    as="body-small"
                                    className="text-sm text-muted-foreground"
                                >
                                    {text}
                                </SiteText>
                            </div>
                        </li>
                    ))}
                </ul>
            </GuideSection>

            <GuideSection id="components" title="Components that move">
                <GuideText>
                    For more than a touch, there is a component that does it.
                </GuideText>
                <GuideTable
                    label="Components that move"
                    head={["Component", "What it does"]}
                    rows={MOVING}
                />
            </GuideSection>

            <GuideSection id="speed" title="Speed and curves">
                <GuideText>
                    The components use the same three speeds and three curves,
                    except for a few long movements, such as a Progress that
                    fills. Press Play to see them side by side.
                </GuideText>
                <SpeedDemo />
                <GuideTable
                    label="Speeds and curves"
                    head={["Class", "Value", "Use it for"]}
                    rows={SPEEDS}
                />
                <GuideText>
                    To make the whole app faster or slower, change the values in
                    your stylesheet:
                </GuideText>
                <CodeBlock
                    label="Change the speeds"
                    code={CHANGE_SPEED}
                    language="css"
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="less-motion" title="Less motion">
                <GuideText>
                    People can ask their device for less motion, because moving
                    things can make them feel sick. The components and the
                    effects then stand still or change at once. For what you
                    animate yourself, add a class that starts with
                    &quot;motion-reduce:&quot;.
                </GuideText>
                <CodeBlock
                    label="Less motion"
                    code={LESS_MOTION}
                    className="mbs-3"
                />
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        To test it, open the Rendering tab in the developer
                        tools of Chrome, and set
                        &quot;prefers-reduced-motion&quot; to
                        &quot;reduce&quot;.
                    </ListItem>
                    <ListItem>
                        Never let motion be the only sign. What moved should
                        also look or read different after it.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="when" title="When to use them">
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        Use one effect for the one thing that matters on a page,
                        such as the main button.
                    </ListItem>
                    <ListItem>
                        Keep confetti for something worth a celebration. On a
                        button people press all day, it gets in the way.
                    </ListItem>
                    <ListItem>
                        Let things open fast. Nobody should wait for an
                        animation to end.
                    </ListItem>
                    <ListItem>
                        Do not put what runs without an end, such as
                        &quot;beam&quot;, beside a text people read.
                    </ListItem>
                </List>
            </GuideSection>
        </Guide>
    );
}
