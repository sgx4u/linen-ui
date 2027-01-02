"use client";

import { type JSX, useState } from "react";
import {
    AppWindowIcon,
    BellIcon,
    CalendarIcon,
    ChartColumnIcon,
    CommandIcon,
    CreditCardIcon,
    ImagesIcon,
    ListIcon,
    MenuIcon,
    PanelLeftIcon,
    TableIcon,
    TextCursorInputIcon,
} from "lucide-react";
import Link from "next/link";

import { Grid } from "@/components/ui/grid";
import { Slider } from "@/components/ui/slider";

const ELEMENTS = [
    { name: "Calendar", href: "/docs/elements/calendar", icon: CalendarIcon },
    { name: "Card", href: "/docs/elements/card", icon: CreditCardIcon },
    { name: "Chart", href: "/docs/elements/chart", icon: ChartColumnIcon },
    { name: "Command", href: "/docs/elements/command", icon: CommandIcon },
    { name: "Dialog", href: "/docs/elements/dialog", icon: AppWindowIcon },
    { name: "Gallery", href: "/docs/elements/gallery", icon: ImagesIcon },
    { name: "Input", href: "/docs/elements/input", icon: TextCursorInputIcon },
    { name: "List", href: "/docs/elements/list", icon: ListIcon },
    { name: "Menubar", href: "/docs/elements/menubar", icon: MenuIcon },
    { name: "Sidebar", href: "/docs/elements/sidebar", icon: PanelLeftIcon },
    { name: "Table", href: "/docs/elements/table", icon: TableIcon },
    { name: "Toast", href: "/docs/elements/toast", icon: BellIcon },
];

export function GridFitDemo(): JSX.Element {
    const [width, setWidth] = useState(100);

    return (
        <div className="flex w-full max-w-3xl flex-col gap-6">
            <div className="w-full max-w-xs self-center">
                <Slider
                    label="Width"
                    min={40}
                    max={100}
                    value={width}
                    valueText={(value) => `${value}%`}
                    onValueChange={(value) => setWidth(value as number)}
                />
            </div>
            <div style={{ width: `${width}%` }}>
                {/* As many columns as fit, each 8rem or wider. */}
                <Grid
                    columns="1"
                    className="grid-cols-[repeat(auto-fill,minmax(min(8rem,100%),1fr))]"
                >
                    {ELEMENTS.map(({ name, href, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className="flex flex-col items-center gap-1.5 rounded-xl border p-4 text-sm hover:bg-muted-accent"
                        >
                            <Icon
                                className="size-5 text-muted-foreground"
                                aria-hidden="true"
                            />
                            {name}
                        </Link>
                    ))}
                </Grid>
            </div>
        </div>
    );
}
