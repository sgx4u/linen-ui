import { type JSX, useEffect } from "react";
import { cn } from "linen-ui";

import { TextAnimate } from "@/components/ui/text-animate";

import { Cursor, Plane, Scene } from "../frame";

/** Where each text is stopped, in milliseconds after its start. */
const MOMENT = 700;

const EFFECTS = ["fade", "rise", "drop", "blur", "zoom"];

export default function TextAnimateScene(): JSX.Element {
    // The picture is taken with less motion, which would show the words at
    // rest. Here they move, and are stopped on the way.
    const match = window.matchMedia.bind(window);
    window.matchMedia = (query) =>
        query.includes("reduced-motion") ? match("not all") : match(query);

    useEffect(() => {
        const timer = setTimeout(() => {
            for (const run of document.getAnimations()) {
                run.pause();
                run.currentTime = MOMENT;
            }
        }, 200);

        return () => clearTimeout(timer);
    }, []);

    return (
        <Scene photo={66} className="dark">
            <div className="absolute inset-0 bg-linear-to-t from-dark to-transparent to-60%" />
            <Plane x={600} y={285} scale={2.45}>
                <p className="text-center text-6xl leading-none font-bold whitespace-nowrap text-light">
                    <TextAnimate by="character" speed={80} text="Words that" />
                    <br />
                    <TextAnimate
                        by="character"
                        effect="drop"
                        speed={82}
                        text="land softly"
                    />
                </p>
            </Plane>
            <Plane x={600} y={545} scale={2}>
                <div className="flex gap-1 rounded-full border bg-glass p-1 text-sm font-medium text-light backdrop-blur-lg">
                    {EFFECTS.map((name) => (
                        <span
                            key={name}
                            className={cn(
                                "rounded-full px-4 py-1.5",
                                name === "drop" && "bg-light text-dark",
                            )}
                        >
                            {name}
                        </span>
                    ))}
                </div>
            </Plane>
            <Cursor x={612} y={562} size={56} />
        </Scene>
    );
}
