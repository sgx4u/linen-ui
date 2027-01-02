import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { URLS } from "@/constants/url.constant";
import { loadCode } from "@/app/docs/_utils/load-code.util";

import { PageHeader } from "../_components/PageHeader";
import { List, ListItem } from "@/components/ui/list";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { TextFormat } from "@/components/ui/text-format";

import { CodeBlock } from "@/components/ui/code-block";
import { SectionPattern } from "../_components/PagePattern";

export const metadata = createMetadata(
    "Styling and Theming",
    "Change the colors, corners and fonts of every component from one stylesheet.",
);

/** Renders the page about the theme. */
export default function StylingPage(): JSX.Element {
    return (
        <div>
            <PageHeader
                page={{
                    path: "/docs/styling",
                    title: 'guide "Styling and Theming"',
                }}
            >
                <SiteText id="styling" as="heading" data-quick-link="true">
                    Styling & Theming
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    Every component relies on CSS variables copied in by the
                    CLI. They are defined once in your global stylesheet, such
                    as &quot;globals.css&quot;, mapped to Tailwind CSS in the
                    same file, and consumed via utility classes or inline
                    styles.
                </SiteText>
            </PageHeader>

            <SiteText
                id="modification"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Modification guide
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    If you want to update the theme or color palette, you can do
                    so by editing the variable in the &quot;globals.css&quot;
                    file.
                </ListItem>
                <ListItem>
                    The{" "}
                    <SiteLink href={`${URLS.DOCS}/theme`}>
                        Theme Builder
                    </SiteLink>{" "}
                    picks the values for you, for light and for dark, and writes
                    them with one command.
                </ListItem>
                <ListItem>
                    As long as you are not changing the variable name, you can
                    update the value of the variable and everything will work as
                    expected.
                </ListItem>
                <ListItem>
                    If you are changing the variable name, you need to update
                    the variable name in individual components as well.
                </ListItem>
                <ListItem>
                    If you are planning to add new variables without changing
                    the existing ones, then feel free to add them and it will
                    work as expected.
                </ListItem>
                <ListItem>
                    The theme does not choose a font. To use your own, load it
                    in your project and set the &quot;--font-sans&quot; variable
                    in the &quot;globals.css&quot; file.
                </ListItem>
                <ListItem>
                    Every element and part has its name in
                    &quot;data-slot&quot;, such as
                    &quot;accordion-trigger&quot;, and its state in an attribute
                    such as &quot;aria-expanded&quot; or &quot;data-state&quot;,
                    so your own CSS can reach it.
                </ListItem>
            </List>

            <SectionPattern place={1} />
            <SiteText
                id="variables"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                List of variables
            </SiteText>
            <CodeBlock
                code={loadCode("../../packages/ui-core/styles/globals.css")}
                language="css"
                className="mbs-3"
            />

            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    Update both light and dark scopes to keep contrast
                    predictable.
                </ListItem>
                <ListItem>
                    Every color works in any utility class, such as
                    &quot;bg-primary&quot;, &quot;text-danger-dark&quot; or
                    &quot;border-muted-light&quot;.
                </ListItem>
                <ListItem>
                    Use logical properties, such as
                    &quot;margin-inline-start&quot;, when you edit a component,
                    so it stays ready for right-to-left languages.
                </ListItem>
            </List>

            <SiteText
                id="design"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Design considerations
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    To some it might seem that there are a lot of variables and
                    that it is a lot of work to maintain. But it is done in this
                    way to suit any design of any scale without totally
                    rethinking the whole design system.
                </ListItem>
                <ListItem>
                    However, if you are planning to create a new design system
                    from scratch, then you can start with a smaller set of
                    variables and add more as you go.
                </ListItem>
            </List>
            <SiteText className="mbs-3 font-semibold">
                This is the idea behind the colors.
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    There are six main colors: primary, secondary, success,
                    warn, danger and muted.
                    <List as="ol" className="ms-6 mbs-3 space-y-2">
                        <ListItem>
                            <TextFormat>Primary:</TextFormat> Main color of the
                            design system.
                        </ListItem>
                        <ListItem>
                            <TextFormat>Secondary:</TextFormat> Accent color of
                            the design system.
                        </ListItem>
                        <ListItem>
                            <TextFormat>Success:</TextFormat> Color used for
                            successful events.
                        </ListItem>
                        <ListItem>
                            <TextFormat>Warn:</TextFormat> Color used for
                            warning events.
                        </ListItem>
                        <ListItem>
                            <TextFormat>Danger:</TextFormat> Color used for
                            error events.
                        </ListItem>
                        <ListItem>
                            <TextFormat>Muted:</TextFormat> Color used for low
                            priority events.
                        </ListItem>
                        <ListItem>
                            <TextFormat>Others:</TextFormat> Colors like
                            background, foreground, border, etc. are derived
                            from these main colors to keep the consistency but
                            also uniquely fit into the design system for
                            specific use cases.
                        </ListItem>
                    </List>
                </ListItem>

                <ListItem>
                    Each main color has three more shades. For all but muted,
                    dark is for words and icons, accent is a soft fill, and
                    light is that fill under the pointer. For primary, dark is
                    also the main button under the pointer, and light is a gray
                    of its own.
                </ListItem>
                <ListItem>
                    Gray has one job per shade: &quot;muted-accent&quot; for a
                    quiet box and a hover, &quot;muted-light&quot; for what is
                    chosen, &quot;muted&quot; for a solid gray and
                    &quot;muted-dark&quot; for a control that is off.
                </ListItem>
                <ListItem>
                    Three colors are see-through: &quot;overlay&quot; dims the
                    page, &quot;ring&quot; is around a field with focus, and
                    &quot;glass&quot; is for frosted boxes. So no class needs an
                    opacity of its own.
                </ListItem>
                <ListItem>
                    The foreground color system is implemented for all the main
                    colors so that light mode, dark mode or any other color
                    theme becomes a breeze.
                </ListItem>
            </List>

            <SiteText className="mbs-3 font-semibold">
                As long as this color system is followed, there is no need to
                rethink the design later.
            </SiteText>
            <SiteText className="mbs-3">
                <TextFormat>Note:</TextFormat> The values of the variables are
                not set in stone and changing the values does not affect the
                design principles. You can change the values to your liking and
                it will work as expected.
            </SiteText>

            <SiteText
                id="utilities"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Utilities & helpers
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    &quot;cn&quot; from &quot;linen-ui&quot; joins class names,
                    and lets a later class win over an earlier one of the same
                    kind.
                </ListItem>
                <ListItem>
                    &quot;defineComponent&quot; from &quot;linen-ui&quot;
                    describes the variants of a component, and
                    &quot;classNameOf&quot; gives the classes of the chosen
                    ones.
                </ListItem>
                <ListItem>
                    The &quot;*-definition.ts&quot; file of each component holds
                    the classes of its looks, sizes and parts. A few small ones
                    are in the &quot;.tsx&quot; file beside it. Most modules
                    have no such file, because they are made of other
                    components.
                </ListItem>
            </List>

            <SectionPattern place={2} />
            <SiteText
                id="effect-classes"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Effect classes
            </SiteText>
            <SiteText className="mbs-3">
                The theme has a few effects as classes. They work on any
                element, in both color modes, and are still for readers who
                asked for less motion.
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    <TextFormat>shimmer</TextFormat> moves a light band over
                    words, for something that is still being made. See{" "}
                    <SiteLink href={`${URLS.DOCS}/elements/text`}>
                        Text
                    </SiteLink>
                    .
                </ListItem>
                <ListItem>
                    <TextFormat>shimmer-box</TextFormat> moves the same band
                    over a box that waits for its content. See{" "}
                    <SiteLink href={`${URLS.DOCS}/elements/skeleton`}>
                        Skeleton
                    </SiteLink>
                    .
                </ListItem>
                <ListItem>
                    <TextFormat>heartbeat</TextFormat> sends a ring out of a
                    dot, for something that is live. It takes the text color.
                    See{" "}
                    <SiteLink href={`${URLS.DOCS}/elements/badge`}>
                        Badge
                    </SiteLink>
                    .
                </ListItem>
                <ListItem>
                    <TextFormat>glass</TextFormat> makes a box frosted glass,
                    over a picture or a page that scrolls. See{" "}
                    <SiteLink href={`${URLS.DOCS}/elements/image`}>
                        Image
                    </SiteLink>
                    .
                </ListItem>
                <ListItem>
                    <TextFormat>shadow-soft</TextFormat> puts a soft glow around
                    a box, the same on every side. See{" "}
                    <SiteLink href={`${URLS.DOCS}/elements/card`}>
                        Card
                    </SiteLink>
                    .
                </ListItem>
            </List>
        </div>
    );
}
