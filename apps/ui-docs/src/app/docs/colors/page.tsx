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
import { Palette } from "./_components/Palette";
import { COLOR_PAIRS } from "./_data/colors.data";
import {
    getContrast,
    getPairStyle,
    getPalette,
} from "./_utils/theme-values.util";

export const metadata = createMetadata(
    "Colors",
    "Every color of the linen-ui theme in light and in dark, what it is for, and how well words read on it.",
);

/** Draws the contrast of a pair in the colors of that pair. */
function drawPair(
    theme: "light" | "dark",
    words: string,
    behind: string,
): JSX.Element {
    return (
        <span
            className="inline-block rounded-md border px-2 py-1 font-medium tabular-nums"
            style={getPairStyle(theme, words, behind)}
        >
            {getContrast(theme, words, behind)}
        </span>
    );
}

const USE = `<div className="rounded-xl border bg-card p-4">
    <p className="text-foreground">Your plan ends soon</p>
    <p className="text-muted-foreground">Renew it to keep your files.</p>
    <span className="bg-warn-accent text-warn-dark">3 days left</span>
</div>`;

/** Renders the page with every color of the theme. */
export default function ColorsPage(): JSX.Element {
    return (
        <Guide
            name="colors"
            title="Colors"
            intro="Each color has one job and a value for light and for dark. Use the name, and your page is right in both without a second class."
        >
            <GuideSection id="palette" title="The palette">
                <GuideText>
                    The left half is the light theme and the right half the dark
                    one. Press a color to copy it.
                </GuideText>
                <Palette groups={getPalette()} />
            </GuideSection>

            <GuideSection id="choose" title="Choose a color">
                <GuideText>
                    Ask these in order. The first yes tells you where to look.
                </GuideText>
                <List as="ol" className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        Does it lie on a picture? Take &quot;light&quot;,
                        &quot;dark&quot; or &quot;overlay&quot;.
                    </ListItem>
                    <ListItem>
                        Does the color say something, such as an error? Take the
                        color with that name.
                    </ListItem>
                    <ListItem>
                        Is the pointer on it? Take &quot;muted-accent&quot;. Is
                        it chosen? Take &quot;muted-light&quot;, or
                        &quot;primary&quot; for the one strong choice.
                    </ListItem>
                    <ListItem>
                        Do other things lie on it? Take &quot;background&quot;
                        or &quot;card&quot;.
                    </ListItem>
                    <ListItem>
                        For anything else, take a gray, and
                        &quot;foreground&quot; or &quot;muted-foreground&quot;
                        for the words.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="use" title="Use a color">
                <GuideText>
                    Every color works in every class that takes one, such as
                    &quot;bg-&quot;, &quot;text-&quot; and &quot;border-&quot;.
                    In your own CSS it is a variable, such as
                    &quot;var(--warn)&quot;.
                </GuideText>
                <CodeBlock code={USE} className="mbs-3" />
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        For words in a color take the one that ends in
                        &quot;-dark&quot;. The plain one is a fill, and it can
                        be too light to read.
                    </ListItem>
                    <ListItem>
                        Do not add an opacity, such as &quot;/50&quot;. It gives
                        a color nobody has checked. There is a softer one for
                        each job.
                    </ListItem>
                    <ListItem>
                        Do not say something with color alone. Add a word or an
                        icon.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="contrast" title="Contrast">
                <GuideText>
                    Words need at least 4.5 to 1 against what is behind them, by
                    WCAG AA. These are the main pairs of the components, each
                    shown in its own colors.
                </GuideText>
                <GuideTable
                    label="Contrast of words"
                    head={["Words", "Behind them", "Light", "Dark"]}
                    rows={COLOR_PAIRS.map(([words, behind]) => [
                        words,
                        behind,
                        drawPair("light", words, behind),
                        drawPair("dark", words, behind),
                    ])}
                />
            </GuideSection>

            <GuideSection id="change" title="Change the colors">
                <GuideText>
                    Pick your own in the{" "}
                    <SiteLink href={`${URLS.DOCS}/theme`}>
                        Theme Builder
                    </SiteLink>
                    , or edit the values in your stylesheet as{" "}
                    <SiteLink href={`${URLS.DOCS}/styling`}>Styling</SiteLink>{" "}
                    shows. Keep the names, change light and dark together, and
                    check the contrast again.
                </GuideText>
            </GuideSection>
        </Guide>
    );
}
