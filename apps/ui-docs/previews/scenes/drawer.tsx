import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    DialogClose,
    DialogDescription,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";

import { AppWindow, Cursor, Live, nature, Plane, Scene } from "../frame";

const COVERS = [109, 36, 104, 113];

function Page(): JSX.Element {
    return (
        <>
            <div className="grid grid-cols-3 gap-4 p-6">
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
            <Drawer defaultOpen>
                <DrawerContent>
                    <DrawerHeader>
                        <DialogTitle>Choose a cover</DialogTitle>
                        <DialogDescription>
                            It shows above your docs page.
                        </DialogDescription>
                    </DrawerHeader>
                    <DrawerBody>
                        <div className="grid grid-cols-4 gap-3 py-1">
                            {COVERS.map((cover, index) => (
                                <img
                                    key={cover}
                                    src={nature(cover)}
                                    alt=""
                                    className={
                                        index === 1
                                            ? "aspect-4/3 w-full rounded-lg object-cover ring-3 ring-primary ring-offset-2 ring-offset-background"
                                            : "aspect-4/3 w-full rounded-lg object-cover"
                                    }
                                />
                            ))}
                        </div>
                    </DrawerBody>
                    <DrawerFooter className="flex-row justify-end">
                        <DialogClose variant="outline">Cancel</DialogClose>
                        <Button>Save cover</Button>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>
        </>
    );
}

export const live = { page: Page };

export default function DrawerScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={7} pattern="grid">
            <Plane x={600} y={338} scale={1.4}>
                <AppWindow>
                    <Live name="page" width={600} height={420} />
                </AppWindow>
            </Plane>
            <Cursor x={926} y={612} />
        </Scene>
    );
}
