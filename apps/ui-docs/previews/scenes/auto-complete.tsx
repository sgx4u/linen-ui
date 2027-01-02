import type { JSX } from "react";
import {
    CalendarDaysIcon,
    CalendarRangeIcon,
    ClockIcon,
    SearchIcon,
} from "lucide-react";

import {
    AutoComplete,
    AutoCompleteContent,
    AutoCompleteInput,
    AutoCompleteItem,
} from "@/components/ui/auto-complete";

import { Cursor, Live, Plane, Scene } from "../frame";

const ELEMENTS = [
    { name: "Date Picker", text: "Picks one day", icon: CalendarDaysIcon },
    {
        name: "Date Range",
        text: "A first and a last day",
        icon: CalendarRangeIcon,
    },
    { name: "Date Time Picker", text: "A day and a time", icon: ClockIcon },
];

function Search(): JSX.Element {
    return (
        <div className="p-8">
            <AutoComplete className="w-72">
                <SearchIcon
                    className="absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                />
                <AutoCompleteInput
                    placeholder="Search components"
                    aria-label="Search components"
                    className="bg-card ps-9"
                />
                <AutoCompleteContent aria-label="Components">
                    {ELEMENTS.map(({ name, text, icon: Icon }) => (
                        <AutoCompleteItem
                            key={name}
                            value={name}
                            textValue={name}
                        >
                            <Icon
                                className="size-4 text-secondary-dark"
                                aria-hidden="true"
                            />
                            <div className="min-w-0 grow">
                                <p className="font-medium">{name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {text}
                                </p>
                            </div>
                        </AutoCompleteItem>
                    ))}
                </AutoCompleteContent>
            </AutoComplete>
        </div>
    );
}

export const live = { search: Search };

export const actions = [
    { type: "click", target: "input", live: "search" },
    { type: "fill", target: "input", live: "search", value: "date" },
    { type: "hover", target: "[role=option] >> nth=1", live: "search" },
] as const;

export default function AutoCompleteScene(): JSX.Element {
    return (
        <Scene tone={9} toneEnd={1} pattern="dots">
            <Plane x={600} y={368} scale={2.3}>
                <Live name="search" width={352} height={290} />
            </Plane>
            <Cursor x={760} y={400} />
        </Scene>
    );
}
