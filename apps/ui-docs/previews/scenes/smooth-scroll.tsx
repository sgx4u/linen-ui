import type { JSX } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";

import { SmoothScroll } from "@/components/ui/smooth-scroll";

import { AppWindow, FLOAT_SHADOW, nature, Plane, Scene } from "../frame";

const PARTS = [
    { title: "Start with the colors", pictures: [12, 95] },
    { title: "Round the corners", pictures: [88, 25] },
    { title: "Check the dark side", pictures: [123, 110] },
];

export default function SmoothScrollScene(): JSX.Element {
    return (
        <Scene tone={5} toneEnd={10} pattern="rings">
            <Plane x={440} y={385} width={440} scale={1.65} tiltY={14}>
                <AppWindow>
                    <SmoothScroll
                        className="h-96 overflow-hidden"
                        ref={(region) => {
                            if (region) region.scrollTop = 130;
                        }}
                    >
                        <img
                            src={nature(44)}
                            alt=""
                            className="h-48 w-full object-cover"
                        />
                        <div className="space-y-4 p-6">
                            <p className="text-2xl font-semibold">
                                Make a theme
                            </p>
                            {PARTS.map(({ title, pictures }) => (
                                <div key={title} className="space-y-3">
                                    <p className="text-lg font-medium">
                                        {title}
                                    </p>
                                    <div className="grid grid-cols-2 gap-3">
                                        {pictures.map((picture) => (
                                            <img
                                                key={picture}
                                                src={nature(picture)}
                                                alt=""
                                                className="aspect-4/3 w-full rounded-lg object-cover"
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </SmoothScroll>
                </AppWindow>
            </Plane>
            {/* The wheel that the page glides after. */}
            <Plane x={990} y={340} scale={2}>
                <div className="flex flex-col items-center gap-2">
                    <ChevronUpIcon className="size-8 text-muted" />
                    <ChevronUpIcon className="-mt-6 size-8 text-muted-foreground" />
                    <div
                        className={`flex h-48 w-30 justify-center rounded-full border bg-card pt-7 ${FLOAT_SHADOW}`}
                    >
                        <span className="h-12 w-4 rounded-full bg-primary" />
                    </div>
                    <ChevronDownIcon className="size-8 text-muted-foreground" />
                    <ChevronDownIcon className="-mt-6 size-8 text-muted" />
                </div>
            </Plane>
        </Scene>
    );
}
