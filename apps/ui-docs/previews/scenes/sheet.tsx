import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    DialogClose,
    DialogDescription,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

import { AppWindow, Cursor, Live, Plane, Scene } from "../frame";

function Page(): JSX.Element {
    return (
        <>
            <div className="grid w-1/2 grid-cols-2 gap-4 p-6">
                {Array.from({ length: 6 }, (_, index) => (
                    <div
                        key={index}
                        className="space-y-3 rounded-xl border p-3"
                    >
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-3 w-2/3" />
                    </div>
                ))}
            </div>
            <Sheet defaultOpen>
                <SheetContent
                    padding="none"
                    className="w-80 flex-col open:flex"
                >
                    <header className="relative border-b p-6">
                        <DialogTitle>Theme</DialogTitle>
                        <DialogDescription>
                            Changes show right away.
                        </DialogDescription>
                        <DialogClose
                            variant="ghost"
                            size="icon-sm"
                            className="absolute inset-e-3 top-3"
                        />
                    </header>
                    <div className="flex-1 space-y-6 p-6">
                        <Input label="Theme name" defaultValue="Calm violet" />
                        <Slider
                            label="Corners"
                            showValue
                            max={24}
                            defaultValue={12}
                            valueText={(value) => `${value}px`}
                        />
                        <label className="flex items-center justify-between text-sm font-medium">
                            Dark mode
                            <Switch aria-label="Dark mode" defaultChecked />
                        </label>
                    </div>
                    <footer className="grid grid-cols-2 gap-3 border-t p-6">
                        <Button variant="outline">Reset</Button>
                        <Button>Save</Button>
                    </footer>
                </SheetContent>
            </Sheet>
        </>
    );
}

export const live = { page: Page };

export default function SheetScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={5} pattern="dots">
            <Plane x={600} y={348} scale={1.36} tiltY={-12}>
                <AppWindow>
                    <Live name="page" width={700} height={440} />
                </AppWindow>
            </Plane>
            <Cursor x={980} y={560} />
        </Scene>
    );
}
