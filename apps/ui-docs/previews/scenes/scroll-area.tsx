import type { JSX } from "react";
import {
    AppWindowIcon,
    BellIcon,
    CalendarIcon,
    CommandIcon,
    MessageSquareIcon,
    SquareCheckIcon,
    TextCursorInputIcon,
} from "lucide-react";

import { ScrollArea } from "@/components/ui/scroll-area";

import { Cursor, nature, Panel, Plane, Scene } from "../frame";

const GROUPS = [
    {
        title: "Forms",
        names: [
            { name: "Calendar", icon: CalendarIcon },
            { name: "Checkbox", icon: SquareCheckIcon },
            { name: "Input", icon: TextCursorInputIcon },
        ],
    },
    {
        title: "Overlays",
        names: [
            { name: "Command", icon: CommandIcon },
            { name: "Dialog", icon: AppWindowIcon },
            { name: "Popover", icon: MessageSquareIcon },
            { name: "Toast", icon: BellIcon },
        ],
    },
];

const PICTURES = [9, 109, 120, 93, 17];

export default function ScrollAreaScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={2} pattern="lines">
            <Plane x={330} y={340} width={240} scale={1.9}>
                <Panel className="h-80 overflow-hidden p-0">
                    <ScrollArea
                        label="Components"
                        orientation="vertical"
                        ref={(region) => {
                            if (region) region.scrollTop = 62;
                        }}
                    >
                        {GROUPS.map(({ title, names }) => (
                            <section key={title}>
                                <h4 className="sticky top-0 z-10 border-b bg-muted-accent px-6 py-2 font-medium">
                                    {title}
                                </h4>
                                <div className="p-2">
                                    {names.map(({ name, icon: Icon }) => (
                                        <p
                                            key={name}
                                            className="flex items-center gap-3 px-3 py-2"
                                        >
                                            <Icon className="size-4" />
                                            {name}
                                        </p>
                                    ))}
                                </div>
                            </section>
                        ))}
                    </ScrollArea>
                </Panel>
            </Plane>
            <Plane x={890} y={345} width={340} scale={1.9}>
                <Panel className="p-2">
                    <ScrollArea
                        label="Background pictures"
                        orientation="horizontal"
                        ref={(region) => {
                            if (region) region.scrollLeft = 80;
                        }}
                    >
                        <div className="flex w-max gap-2 pb-2">
                            {PICTURES.map((picture) => (
                                <img
                                    key={picture}
                                    src={nature(picture)}
                                    alt=""
                                    className="h-48 w-40 rounded-lg object-cover"
                                />
                            ))}
                        </div>
                    </ScrollArea>
                </Panel>
            </Plane>
            <Cursor x={880} y={420} />
        </Scene>
    );
}
