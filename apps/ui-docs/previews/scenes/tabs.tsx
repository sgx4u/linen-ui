import type { JSX } from "react";
import { BlocksIcon, PaletteIcon, RocketIcon } from "lucide-react";

import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs";

import { Cursor, nature, Panel, Plane, Scene } from "../frame";

const TOPICS = [
    {
        value: "Build",
        icon: BlocksIcon,
        picture: 113,
        title: "Start with ready parts",
    },
    {
        value: "Style",
        icon: PaletteIcon,
        picture: 38,
        title: "Make the theme yours",
    },
    { value: "Ship", icon: RocketIcon, picture: 27, title: "Publish the page" },
];

export default function TabsScene(): JSX.Element {
    return (
        <Scene tone={3} toneEnd={10} pattern="dots">
            <Plane x={600} y={372} width={420} scale={2.15}>
                <Panel className="p-4">
                    <Tabs defaultValue="Style" variant="pill">
                        <TabList label="Steps" className="mx-auto">
                            {TOPICS.map(({ value, icon: Icon }) => (
                                <Tab
                                    key={value}
                                    value={value}
                                    className="min-h-10 px-6 text-base"
                                >
                                    <Icon className="size-4" />
                                    {value}
                                </Tab>
                            ))}
                        </TabList>
                        {TOPICS.map(({ value, picture, title }) => (
                            <TabPanel
                                key={value}
                                value={value}
                                className="space-y-3"
                            >
                                <img
                                    src={nature(picture)}
                                    alt=""
                                    className="h-32 w-full rounded-lg object-cover"
                                />
                                <p className="text-lg font-semibold">{title}</p>
                            </TabPanel>
                        ))}
                    </Tabs>
                </Panel>
            </Plane>
            <Cursor x={940} y={190} />
        </Scene>
    );
}
