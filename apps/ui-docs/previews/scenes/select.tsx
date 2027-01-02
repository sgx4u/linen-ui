import type { JSX } from "react";
import {
    CalendarIcon,
    ChartColumnIcon,
    CommandIcon,
    ImagesIcon,
    MousePointerClickIcon,
} from "lucide-react";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { Cursor, Live, Plane, Scene } from "../frame";

const OPTIONS = [
    { name: "Button", use: "Starts an action", icon: MousePointerClickIcon },
    { name: "Calendar", use: "Picks a day or a range", icon: CalendarIcon },
    { name: "Chart", use: "Draws data", icon: ChartColumnIcon },
    { name: "Command", use: "Finds and runs actions", icon: CommandIcon },
    { name: "Gallery", use: "Shows many pictures", icon: ImagesIcon },
];

function Menu(): JSX.Element {
    return (
        <div className="p-10">
            <Select defaultValue="Calendar">
                <SelectTrigger aria-label="Component" className="w-64">
                    <CalendarIcon className="size-4 shrink-0" />
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {OPTIONS.map(({ name, use, icon: Icon }) => (
                        <SelectItem
                            key={name}
                            value={name}
                            textValue={name}
                            className="gap-3 py-1.5"
                        >
                            <Icon className="size-4 shrink-0" />
                            <span>
                                <span className="block">{name}</span>
                                <span className="block text-xs text-muted-foreground">
                                    {use}
                                </span>
                            </span>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}

export const live = { menu: Menu };

export const actions = [
    { type: "click", target: "[role=combobox]", live: "menu" },
    { type: "hover", target: "[role=option] >> nth=2", live: "menu" },
] as const;

export default function SelectScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={2} pattern="grid">
            <Plane x={600} y={365} scale={1.95} rotate={7}>
                <Live name="menu" width={336} height={400} />
            </Plane>
            <Cursor x={735} y={430} />
        </Scene>
    );
}
