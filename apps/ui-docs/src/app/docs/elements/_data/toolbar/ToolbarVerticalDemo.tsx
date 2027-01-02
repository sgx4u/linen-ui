"use client";

import { useState, type JSX } from "react";
import {
    Contrast,
    Crop,
    FlipHorizontal2,
    RotateCw,
    Sun,
    Undo2,
} from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Toggle } from "@/components/ui/toggle";
import { Toolbar, ToolbarSeparator } from "@/components/ui/toolbar";
import { URLS } from "@/constants/url.constant";

export function ToolbarVerticalDemo(): JSX.Element {
    const [turns, setTurns] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [looks, setLooks] = useState({
        "Black and white": false,
        Brighter: false,
        "Square crop": false,
    });

    /** A Toggle of one look. */
    const look = (name: keyof typeof looks, icon: JSX.Element): JSX.Element => (
        <Toggle
            aria-label={name}
            size="icon-sm"
            pressed={looks[name]}
            onPressedChange={(on) => setLooks({ ...looks, [name]: on })}
        >
            {icon}
        </Toggle>
    );

    return (
        <div className="flex w-full max-w-md items-center gap-3">
            <Toolbar label="Picture tools" orientation="vertical">
                <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Rotate"
                    onClick={() => setTurns(turns + 1)}
                >
                    <RotateCw aria-hidden="true" />
                </Button>
                <Toggle
                    aria-label="Mirror"
                    size="icon-sm"
                    pressed={flipped}
                    onPressedChange={setFlipped}
                >
                    <FlipHorizontal2 className="size-4" aria-hidden="true" />
                </Toggle>
                {look("Square crop", <Crop className="size-4" />)}
                <ToolbarSeparator />
                {look("Black and white", <Contrast className="size-4" />)}
                {look("Brighter", <Sun className="size-4" />)}
                <ToolbarSeparator />
                <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Start over"
                    onClick={() => {
                        setTurns(0);
                        setFlipped(false);
                        setLooks({
                            "Black and white": false,
                            Brighter: false,
                            "Square crop": false,
                        });
                    }}
                >
                    <Undo2 aria-hidden="true" />
                </Button>
            </Toolbar>
            <div className="flex aspect-square min-w-0 flex-1 items-center justify-center overflow-hidden rounded-xl bg-muted">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/99.webp`}
                    alt="Lights of cars on a highway at dusk"
                    className={cn(
                        "size-full object-cover transition-[rotate,scale,filter,padding] duration-slow motion-reduce:transition-none",
                        looks["Square crop"] && "p-10",
                        looks["Black and white"] && "grayscale",
                        looks.Brighter && "brightness-125",
                        flipped && "-scale-x-100",
                    )}
                    style={{ rotate: `${String(turns * 90)}deg` }}
                />
            </div>
        </div>
    );
}
