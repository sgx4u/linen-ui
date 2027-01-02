import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { URLS } from "@/constants/url.constant";

import { SiteLink } from "@/app/_components/site/SiteLink";
import { CodeBlock } from "@/components/ui/code-block";
import { List, ListItem } from "@/components/ui/list";
import {
    Guide,
    GuideSection,
    GuideTable,
    GuideText,
} from "../_components/Guide";
import {
    CornerFormula,
    CornersSample,
    NestedCornersSample,
    RowSample,
    SizesSample,
    SpacesSample,
    TitleSample,
} from "./_components/Samples";

export const metadata = createMetadata(
    "Design Guide",
    "The sizes, spaces, corners and text styles that every component of linen-ui shares, so your own screens match.",
);

/** What words are for, in the order of the questions. */
const TEXTS = [
    ["The one main line of a landing page", "48px, bold", "36px"],
    ["A number that is the point of its box", "24px, semibold", "24px"],
    ["The title of the page, h1", "36px, bold", "30px"],
    ["The title of a section, h2", "24px, bold", "20px"],
    ["The title of a part of a section, h3", "20px, semibold", "18px"],
    ["The title of a box", "14, 16 or 18px, by the next list", "The same"],
    ["A label: a group name, a badge", "12px, medium", "12px"],
    ["What adds a little: a time, a hint", "12px", "12px"],
    ["A chosen or pressed thing, the name of a field", "14px, medium", "14px"],
    ["Other words in a box or a control", "14px", "14px"],
    ["Text straight on the page", "16px", "16px"],
];

/** The title of a box, in the order of the questions. */
const BOX_TITLES = [
    ["It shares its line with a button or an icon", "14px", "Toast, Accordion"],
    ["Its box is inside another box", "14px", "A card in a card"],
    ["Its box opens beside a control", "16px", "Popover, Tour"],
    ["Any other box", "18px", "Card, Dialog, Sheet"],
];

/** The space inside a box, in the order of the questions. */
const INSIDE = [
    ["It holds only rows, such as a menu", "4px", "p-1"],
    ["It is in another box, or is one row, such as an Alert", "12px", "p-3"],
    [
        "It opens beside a control, or stands in a row of three or more",
        "16px",
        "p-4",
    ],
    ["Any other box: a Card, a Dialog, a Sheet", "24px", "p-6"],
];

/** The formula with the numbers of some parts. */
const NESTED_SUMS = [
    ["A tab in its bar", "12 − 4 − 0 = 8", "8px"],
    ["A row in a menu", "12 − 4 − 1 = 7", "7px"],
    ["A button in a small panel", "12 − 8 − 1 = 3", "6px, which is half of 12"],
];

/** A section of a page, with the sizes and spaces of the lists. */
const SCREEN_CODE = `<section className="mt-12 laptop:mt-16">
    {/* An h2. Its text starts right under it. */}
    <h2 className="text-xl font-bold laptop:text-2xl">Plans</h2>
    <p>Change your plan at any time.</p>

    {/* The content starts 16px under the text. Equal things are 16px apart. */}
    <div className="mt-4 grid gap-4 laptop:grid-cols-2">
        {/* Any other box: 24px inside, and 12px between its blocks. */}
        <div className="flex flex-col gap-3 rounded-xl border p-6">
            {/* The title and its details touch. */}
            <div>
                <h3 className="text-lg leading-6 font-semibold">Team</h3>
                <p className="text-sm text-muted-foreground">
                    For people who work together.
                </p>
            </div>
            {/* Buttons side by side are 8px apart. */}
            <div className="flex gap-2">
                <Button>Choose</Button>
                <Button variant="outline">Compare</Button>
            </div>
        </div>
    </div>
</section>`;

const NESTED_CODE = `<div className="rounded-xl p-1">
    {/* 12px outside, less 4px of space, is 8px. */}
    <div className="rounded-lg">…</div>
</div>

<div className="rounded-xl border p-1">
    {/* The border counts too: 12px less 5px. */}
    <div className="rounded-[calc(var(--radius-xl)-5px)]">…</div>
</div>`;

/** Renders the guide about sizes, spaces and corners. */
export default function DesignGuidePage(): JSX.Element {
    return (
        <Guide
            name="design-guide"
            title="Design Guide"
            intro="Every component takes its sizes from the same short list. Use that list for your own parts too, and the whole app looks like one piece."
        >
            <GuideSection id="sizes" title="Sizes of controls">
                <GuideText>
                    A Button, an Input, a Select and a Toggle of one size have
                    the same height, so a row of them lines up. Use one size for
                    the whole row.
                </GuideText>
                <SizesSample />
                <GuideText>
                    &quot;md&quot; is right for most pages. Take &quot;sm&quot;
                    in a toolbar or a table, and &quot;lg&quot; for the main
                    button of a landing page. What people tap with a finger
                    should be at least 24px wide and high.
                </GuideText>
            </GuideSection>

            <GuideSection id="spacing" title="Space between things">
                <GuideText>
                    The closer two things are, the more they belong together. Go
                    down this list and stop at the first line that fits.
                </GuideText>
                <SpacesSample />
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        The space around a group is always larger than the space
                        inside it. If it is not, one of the two is wrong.
                    </ListItem>
                    <ListItem>
                        Set the space with &quot;gap&quot; on the box around the
                        things, or with a{" "}
                        <SiteLink href={`${URLS.DOCS}/elements/stack`}>
                            Stack
                        </SiteLink>
                        , not with a margin on each.
                    </ListItem>
                    <ListItem>
                        The text under an h2 or an h3 starts right under it. A
                        list is 8px away, and a table, a box or code 12px. When
                        there is a text first, what comes after it is 16px under
                        it.
                    </ListItem>
                    <ListItem>
                        The title of a page, its h1, is the one title with space
                        under it: 8px to its description. So is the main line of
                        a landing page.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="inside" title="Space inside a box">
                <GuideText>
                    It is the same on all four sides. Here too, the first line
                    that fits gives the space.
                </GuideText>
                <GuideTable
                    label="Space inside a box"
                    head={["The box", "Space", "Class"]}
                    rows={INSIDE}
                />
                <GuideText>
                    A few parts have a space of their own, because they are
                    small or float: a Drawer and a Floating Window have 16px,
                    and the bubble of a Message has 12px at its sides and 8px
                    above and below.
                </GuideText>
            </GuideSection>

            <GuideSection id="text" title="Text">
                <GuideText>
                    Ask what the words are for. The first line that fits gives
                    the size, so the same thing has one size on every page.
                </GuideText>
                <GuideTable
                    label="Sizes of words"
                    head={["What it is", "Size", "On a phone"]}
                    rows={TEXTS}
                />
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        Use three sizes at most in one box. Make words stand out
                        with their weight or their color before you make them
                        larger.
                    </ListItem>
                    <ListItem>
                        The level of a heading does not give its size. The title
                        of a card can be an h3, and still has the size of its
                        box.
                    </ListItem>
                    <ListItem>
                        A control with a &quot;size&quot; has words of 12px for
                        &quot;xs&quot;, 14px for &quot;sm&quot; and
                        &quot;md&quot;, 16px for &quot;lg&quot; and 18px for
                        &quot;xl&quot;.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="titles" title="A title and its details">
                <GuideText>
                    The title of a box is semibold, and the box decides its
                    size. Its details are 14px and gray, and start right under
                    it with no space between the two.
                </GuideText>
                <GuideTable
                    label="The title of a box"
                    head={["The box", "Size", "Such as"]}
                    rows={BOX_TITLES}
                />
                <TitleSample />
            </GuideSection>

            <GuideSection id="example" title="All of it together">
                <GuideText>
                    One section of a page, with each size and space from the
                    lists above.
                </GuideText>
                <CodeBlock
                    label="All of it together"
                    code={SCREEN_CODE}
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="rows" title="Rows of a list">
                <GuideText>
                    A row of a menu, of a list or of a side menu is at least
                    32px high, with 8px at the sides. Its icon is 16px and
                    stands 8px from the words.
                </GuideText>
                <RowSample />
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        In a menu the rows touch, so the pointer is always on
                        one of them.
                    </ListItem>
                    <ListItem>
                        On the page they are 2px apart, so a chosen row and the
                        one under the pointer do not run into each other.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="corners" title="Corners">
                <GuideText>
                    Ask what the thing is, not how big it is. One thing has
                    small corners, and a box that holds things has larger ones.
                </GuideText>
                <CornersSample />
                <GuideText>
                    The 6px and the 12px follow &quot;--radius&quot; in your
                    stylesheet. Change it once, and every component changes with
                    it.
                </GuideText>
            </GuideSection>

            <GuideSection id="nested-corners" title="A corner inside a corner">
                <GuideText>
                    Two corners look right when the space between them is even
                    all the way round. Work the inner one out from the outer
                    one:
                </GuideText>
                <CornerFormula />
                <GuideTable
                    label="Inner corners worked out"
                    head={["Example", "Outer − space − border", "Inner corner"]}
                    rows={NESTED_SUMS}
                />
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        Never go under half of the outer corner. A smaller one
                        looks sharp.
                    </ListItem>
                    <ListItem>
                        With more than 16px between the two, leave the formula.
                        The part keeps its own corner.
                    </ListItem>
                </List>
                <NestedCornersSample />
                <CodeBlock
                    label="A corner inside a corner"
                    code={NESTED_CODE}
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="colors" title="Colors">
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        Use one strong button in a view, and make the others
                        quiet.
                    </ListItem>
                    <ListItem>
                        Keep green, amber and red for success, warnings and
                        errors. People read a meaning in them.
                    </ListItem>
                    <ListItem>
                        Take every color from the theme, so light and dark both
                        work. The{" "}
                        <SiteLink href={`${URLS.DOCS}/colors`}>Colors</SiteLink>{" "}
                        page shows each one with its job.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="check" title="Check your screen">
                <List as="ol" className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        Every control in a row has the same size.
                    </ListItem>
                    <ListItem>
                        Every space and every text size is from the lists.
                    </ListItem>
                    <ListItem>
                        A box has at most three text sizes, and its title is not
                        larger than the title of the section around it.
                    </ListItem>
                    <ListItem>The corners fit into each other.</ListItem>
                    <ListItem>
                        One thing on the screen stands out, and it is the right
                        one.
                    </ListItem>
                    <ListItem>
                        It works on a phone, in dark mode and with long words.
                    </ListItem>
                </List>
            </GuideSection>
        </Guide>
    );
}
