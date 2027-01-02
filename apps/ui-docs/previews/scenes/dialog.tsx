import type { JSX } from "react";
import { GlobeIcon } from "lucide-react";

import { Background } from "@/components/ui/background";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";

import { AppWindow, Cursor, Live, Plane, Scene } from "../frame";

function Page(): JSX.Element {
    return (
        <>
            <div className="grid grid-cols-3 gap-4 p-6">
                {Array.from({ length: 9 }, (_, index) => (
                    <div
                        key={index}
                        className="space-y-3 rounded-xl border p-3"
                    >
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-3 w-2/3" />
                    </div>
                ))}
            </div>
            <Dialog defaultOpen>
                <DialogContent padding="none" className="w-90 overflow-hidden">
                    <Background
                        variant="bg-gradient"
                        texture="grain"
                        colors={[
                            "bg-tone-7",
                            "bg-tone-8",
                            "bg-tone-10",
                            "bg-tone-2",
                        ]}
                        className="h-20 min-h-0"
                    />
                    <div className="space-y-4 p-6">
                        <div>
                            <DialogTitle>Publish project</DialogTitle>
                            <DialogDescription>
                                Share your docs with the team.
                            </DialogDescription>
                        </div>
                        <Input label="Project name" defaultValue="Linen UI" />
                        <div className="flex items-center gap-3 rounded-xl border p-3 text-sm font-medium">
                            <GlobeIcon className="size-5 text-muted-foreground" />
                            <span className="flex-1">Public docs</span>
                            <Switch aria-label="Public docs" defaultChecked />
                        </div>
                        <div className="flex justify-end gap-2">
                            <DialogClose variant="ghost">Cancel</DialogClose>
                            <Button>Publish</Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

export const live = { page: Page };

export default function DialogScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={10} pattern="dots">
            <Plane x={600} y={352} scale={1.52}>
                <AppWindow>
                    <Live name="page" width={640} height={420} />
                </AppWindow>
            </Plane>
            <Cursor x={824} y={607} />
        </Scene>
    );
}
