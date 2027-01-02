import type { JSX } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

import { nature, Panel, Plane, Scene } from "../frame";

function Loading(): JSX.Element {
    return (
        <Panel className="space-y-4">
            <Skeleton className="h-32 w-full rounded-lg" />
            <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                </div>
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-9 w-28 rounded-lg" />
        </Panel>
    );
}

export default function SkeletonScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={7} pattern="dots">
            <Plane x={270} y={400} width={260} scale={1.9} rotate={-8}>
                <Panel className="space-y-4">
                    <img
                        src={nature(12)}
                        alt=""
                        className="h-32 w-full rounded-lg object-cover"
                    />
                    <div className="flex items-center gap-3">
                        <Avatar label="Docs Writer" size="lg">
                            <AvatarImage src={nature(90)} alt="" />
                            <AvatarFallback>DW</AvatarFallback>
                        </Avatar>
                        <p className="text-sm font-medium">
                            Theme guide
                            <span className="block font-normal text-muted-foreground">
                                Docs Writer
                            </span>
                        </p>
                    </div>
                    <p className="text-sm">
                        Pick a color and the shades follow.
                    </p>
                </Panel>
            </Plane>
            <Plane x={770} y={345} width={300} scale={2.1} rotate={5}>
                <Loading />
            </Plane>
        </Scene>
    );
}
