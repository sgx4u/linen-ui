import type { JSX } from "react";
import {
    BlocksIcon,
    BookOpenIcon,
    DownloadIcon,
    MapIcon,
    PaletteIcon,
    RocketIcon,
    SettingsIcon,
    TerminalIcon,
} from "lucide-react";

import { ScrollHint } from "@/components/ui/scroll-hint";

import { Cursor, Panel, Plane, Scene } from "../frame";

const PAGES = [
    { name: "Get started", icon: BookOpenIcon },
    { name: "Installation", icon: DownloadIcon },
    { name: "Components", icon: BlocksIcon },
    { name: "Styling", icon: PaletteIcon },
    { name: "Configuration", icon: SettingsIcon },
    { name: "Commands", icon: TerminalIcon },
    { name: "Releases", icon: RocketIcon },
    { name: "Roadmap", icon: MapIcon },
];

export default function ScrollHintScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={10} pattern="dots">
            <Plane x={600} y={338} width={280} scale={2.1} rotate={7}>
                <Panel className="overflow-hidden p-0">
                    <ScrollHint
                        label="Docs pages"
                        fadeColor="card"
                        fadeSize="xl"
                        className="h-72"
                        ref={(region) => {
                            if (region) region.scrollTop = 66;
                        }}
                    >
                        <div className="p-3">
                            {PAGES.map(({ name, icon: Icon }) => (
                                <p
                                    key={name}
                                    className="flex items-center gap-3 px-3 py-3 text-base font-medium"
                                >
                                    <Icon className="size-5" />
                                    {name}
                                </p>
                            ))}
                        </div>
                    </ScrollHint>
                </Panel>
            </Plane>
            <Cursor x={590} y={572} />
        </Scene>
    );
}
