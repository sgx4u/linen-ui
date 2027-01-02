"use client";

import { type JSX, useEffect, useState } from "react";
import { RotateCcwIcon, ShuffleIcon } from "lucide-react";

import {
    encodeTheme,
    themeBlock,
    themeColors,
    themeCss,
    themeNeutrals,
    themePresets,
    themeRadii,
    type ThemeType,
} from "@linen-ui/cli/theme";

import { getLibraryCommands } from "@/app/docs/_utils/package-commands.util";

import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteText } from "@/app/_components/site/SiteText";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs";
import { ThemeBar } from "./ThemeBar";
import { ThemeComponents } from "./ThemeComponents";
import { ThemeControls } from "./ThemeControls";
import { ThemePreview } from "./ThemePreview";
import { ThemeScreens } from "./ThemeScreens";
import { SectionPattern } from "../../_components/PagePattern";

/** The theme the page opens with, which is the one of the website. */
const DEFAULT_THEME = themePresets["default"] as ThemeType;

/** One value of a list, by chance. */
function pickOne(values: ReadonlyArray<string>): string {
    return values[Math.floor(Math.random() * values.length)] ?? "";
}

/** Renders the choices of a theme, a preview and the ways to take it along. */
export function ThemeBuilder(): JSX.Element {
    const [theme, setTheme] = useState(DEFAULT_THEME);
    const code = encodeTheme(theme);
    const css = themeCss(theme);

    // The whole website wears the theme while this page is open. Next.js keeps a
    // page that was left in the document, so the style goes with the effect.
    useEffect(() => {
        const style = document.createElement("style");
        style.textContent = css;
        document.head.append(style);

        return () => style.remove();
    }, [css]);

    const shuffle = (): void => {
        setTheme({
            ...theme,
            neutral: pickOne(themeNeutrals),
            // A gray for the main color is one of many, so hues come up more.
            primary: pickOne(themeColors),
            secondary: pickOne(themeColors.slice(themeNeutrals.length)),
            radius: pickOne(Object.keys(themeRadii)),
        });
    };

    return (
        <>
            <div className="mbs-6 grid items-start gap-6 tablet:grid-cols-[17rem_minmax(0,1fr)]">
                <div className="flex flex-col gap-6">
                    <ThemeControls theme={theme} onThemeChange={setTheme} />
                    <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" onClick={shuffle}>
                            <ShuffleIcon aria-hidden="true" />
                            Shuffle
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setTheme(DEFAULT_THEME)}
                            disabled={css === ""}
                            focusableWhenDisabled
                        >
                            <RotateCcwIcon aria-hidden="true" />
                            Reset
                        </Button>
                    </div>
                </div>
                <ThemePreview />
            </div>

            <SiteText
                id="use-it"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Use it
            </SiteText>
            <SiteText className="text-muted-foreground">
                Run one command, or copy the CSS to the end of your global
                stylesheet.
            </SiteText>
            <Tabs
                defaultValue="project"
                variant="underline"
                className="mbs-3 gap-0"
            >
                <TabList label="Way to use the theme">
                    <Tab value="project" className="h-9">
                        Your project
                    </Tab>
                    <Tab value="new" className="h-9">
                        New setup
                    </Tab>
                    <Tab value="css" className="h-9">
                        CSS
                    </Tab>
                </TabList>
                <TabPanel value="project">
                    <CommandTabs
                        label="Command that changes the theme"
                        commands={getLibraryCommands(`theme ${code}`)}
                    />
                </TabPanel>
                <TabPanel value="new">
                    <CommandTabs
                        label="Command that sets the library up with the theme"
                        commands={getLibraryCommands(`init --theme ${code}`)}
                    />
                </TabPanel>
                <TabPanel value="css">
                    {css === "" ? (
                        <SiteText className="mbs-3 text-muted-foreground">
                            This is the theme the library comes with, so there
                            is nothing to copy. Change something first.
                        </SiteText>
                    ) : (
                        <CodeBlock
                            code={themeBlock(theme)}
                            language="css"
                            className="mbs-3"
                        />
                    )}
                </TabPanel>
            </Tabs>

            <SectionPattern place={1} />
            {/* The bar stays in view for as long as the samples do. */}
            <div className="mbs-12 laptop:mbs-16">
                <SiteText id="real-screens" as="title" data-quick-link="true">
                    Real screens
                </SiteText>
                <SiteText className="text-muted-foreground">
                    Whole pages of an app in your theme. Change the theme with
                    the bar at the bottom.
                </SiteText>
                <ThemeScreens />

                <SiteText
                    id="more-components"
                    as="title"
                    className="mbs-12 laptop:mbs-16"
                    data-quick-link="true"
                >
                    More components
                </SiteText>
                <SiteText className="text-muted-foreground">
                    The parts you use most. All of them work, so try them.
                </SiteText>
                <ThemeComponents />

                <ThemeBar
                    theme={theme}
                    onThemeChange={setTheme}
                    onShuffle={shuffle}
                />
            </div>
        </>
    );
}
