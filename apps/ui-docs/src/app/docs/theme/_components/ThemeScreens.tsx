"use client";

import type { ComponentType, JSX } from "react";

import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs";
import { BoardScreen } from "./screens/BoardScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { MessagesScreen } from "./screens/MessagesScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { WebsiteScreen } from "./screens/WebsiteScreen";

const SCREENS: ReadonlyArray<{ name: string; Screen: ComponentType }> = [
    { name: "Dashboard", Screen: DashboardScreen },
    { name: "Website", Screen: WebsiteScreen },
    { name: "Messages", Screen: MessagesScreen },
    { name: "Board", Screen: BoardScreen },
    { name: "Settings", Screen: SettingsScreen },
];

/** Renders whole screens of an app, one at a time, in the theme of the page. */
export function ThemeScreens(): JSX.Element {
    return (
        <Tabs defaultValue="Dashboard" className="mbs-3">
            <TabList label="Screens" className="max-w-full overflow-x-auto">
                {SCREENS.map(({ name }) => (
                    <Tab key={name} value={name}>
                        {name}
                    </Tab>
                ))}
            </TabList>
            {SCREENS.map(({ name, Screen }) => (
                <TabPanel key={name} value={name}>
                    <div className="@container overflow-hidden rounded-xl border bg-background shadow-sm">
                        <Screen />
                    </div>
                </TabPanel>
            ))}
        </Tabs>
    );
}
