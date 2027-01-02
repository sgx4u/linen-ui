import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { List, ListItem } from "@/components/ui/list";
import { SiteText } from "@/app/_components/site/SiteText";
import { PageHeader } from "../_components/PageHeader";
import { ThemeBuilder } from "./_components/ThemeBuilder";

export const metadata = createMetadata(
    "Theme Builder",
    "Pick colors, corners and a font, see them on real components, and take them to your project with one command.",
);

/** Renders the page where a reader makes a theme. */
export default function ThemePage(): JSX.Element {
    return (
        // The hidden parts of the samples are placed from here, not from the
        // window, which would make the whole window scroll.
        <div className="relative">
            <PageHeader
                page={{ path: "/docs/theme", title: 'guide "Theme Builder"' }}
            >
                <SiteText
                    id="theme-builder"
                    as="heading"
                    data-quick-link="true"
                >
                    Theme Builder
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    Pick colors, corners and a font. This whole page changes
                    with every choice. Switch between light and dark at the top
                    to see both.
                </SiteText>
            </PageHeader>

            <ThemeBuilder />

            <SiteText
                id="how-it-works"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                How it works
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    A theme is a short code. It holds every choice, so share it
                    with your team and all of you get the same look.
                </ListItem>
                <ListItem>
                    The command &quot;theme&quot; writes it to the end of your
                    global stylesheet, for light and for dark. Your components
                    stay as they are.
                </ListItem>
                <ListItem>
                    Run it again with another code to change the theme, or with
                    &quot;default&quot; to take it away.
                </ListItem>
                <ListItem>
                    If you change the written colors by hand, the command keeps
                    them. Add &quot;--overwrite&quot; to replace them.
                </ListItem>
                <ListItem>
                    The fonts come with the device of the reader, so nothing is
                    downloaded and they can look a little different on each.
                </ListItem>
            </List>
        </div>
    );
}
