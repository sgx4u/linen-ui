import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    FloatingWindow,
    FloatingWindowBody,
    FloatingWindowClose,
    FloatingWindowContent,
    FloatingWindowHeader,
    FloatingWindowMaximize,
    FloatingWindowMinimize,
    FloatingWindowTitle,
} from "@/components/ui/floating-window";
import { Image } from "@/components/ui/image";

import { AppWindow, Cursor, Live, nature, Plane, Scene } from "../frame";

const COLORS = [
    { name: "Primary", mark: "bg-primary" },
    { name: "Success", mark: "bg-success" },
    { name: "Warn", mark: "bg-warn" },
    { name: "Danger", mark: "bg-danger" },
];

function Page(): JSX.Element {
    return (
        <div className="p-6">
            <Image
                src={nature(18)}
                alt=""
                loading="eager"
                className="h-52 w-full rounded-xl"
            />
            <p className="mbs-4 text-2xl font-semibold">Getting started</p>
            <p className="mbs-1 w-64 text-muted-foreground">
                Add the components you need and make them yours.
            </p>
            <Button className="mbs-4">Read the guide</Button>
            <FloatingWindow
                defaultOpen
                defaultPosition={{ x: 222, y: 70 }}
                defaultSize={{ width: 310, height: 204 }}
            >
                <FloatingWindowContent>
                    <FloatingWindowHeader>
                        <FloatingWindowTitle>Theme notes</FloatingWindowTitle>
                        <FloatingWindowMinimize />
                        <FloatingWindowMaximize />
                        <FloatingWindowClose />
                    </FloatingWindowHeader>
                    <FloatingWindowBody>
                        <p className="text-muted-foreground">
                            Try a color on the page behind.
                        </p>
                        <div className="mbs-3 grid grid-cols-2 gap-2">
                            {COLORS.map(({ name, mark }) => (
                                <Button
                                    key={name}
                                    variant="outline"
                                    className="justify-start"
                                >
                                    <span
                                        className={`size-3 rounded-full ${mark}`}
                                    />
                                    {name}
                                </Button>
                            ))}
                        </div>
                    </FloatingWindowBody>
                </FloatingWindowContent>
            </FloatingWindow>
        </div>
    );
}

export const live = { page: Page };

export default function FloatingWindowScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={10} pattern="grid">
            <Plane x={600} y={385} scale={2.15}>
                <AppWindow>
                    <Live name="page" width={540} height={320} />
                </AppWindow>
            </Plane>
            <Cursor x={800} y={275} size={56} />
        </Scene>
    );
}
