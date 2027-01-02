import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TourModule } from "@/components/ui/tour-module";

import { AppWindow, Live, nature, Plane, Scene } from "../frame";

const STEPS = [
    {
        target: "#publish",
        title: "Publish your page",
        content: "When it is ready, this button puts it online.",
    },
    { target: "#page", title: "Your page" },
    { target: "#pictures", title: "Pictures" },
];

function Page(): JSX.Element {
    return (
        <div className="p-6">
            <div className="flex items-center justify-between">
                <p className="text-lg font-semibold">Gallery</p>
                <Button id="publish">Publish</Button>
            </div>
            <img
                src={nature(28)}
                alt=""
                className="mbs-4 h-48 w-full rounded-xl object-cover"
            />
            <div className="mbs-3 grid grid-cols-4 gap-3">
                {[21, 110, 131, 45].map((picture) => (
                    <img
                        key={picture}
                        src={nature(picture)}
                        alt=""
                        className="h-20 w-full rounded-lg object-cover"
                    />
                ))}
            </div>
            <Skeleton className="mbs-4 h-3 w-2/3" />
            <TourModule steps={STEPS} defaultOpen />
        </div>
    );
}

export const live = { page: Page };

export const actions = [{ type: "wait", value: "600" }] as const;

export default function TourScene(): JSX.Element {
    return (
        <Scene tone={9} toneEnd={2} pattern="dots">
            <Plane x={570} y={420} scale={1.9}>
                <AppWindow>
                    <Live name="page" width={560} height={380} />
                </AppWindow>
            </Plane>
        </Scene>
    );
}
