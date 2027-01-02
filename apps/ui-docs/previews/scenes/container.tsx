import type { JSX } from "react";
import { ArrowLeftRightIcon } from "lucide-react";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Image } from "@/components/ui/image";
import { Skeleton } from "@/components/ui/skeleton";

import { AppWindow, nature, Plane, Scene } from "../frame";

function Margin(): JSX.Element {
    return (
        <div className="flex flex-1 items-center justify-center bg-muted-accent">
            <ArrowLeftRightIcon className="size-7 text-muted-foreground" />
        </div>
    );
}

export default function ContainerScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={10} pattern="dots">
            <Plane x={600} y={360} width={760} scale={1.45}>
                <AppWindow>
                    <div className="flex">
                        <Margin />
                        <div className="w-xl shrink-0 border-x-2 border-dashed border-primary">
                            <Container size="mobile" className="space-y-4 py-6">
                                <div className="flex items-center justify-between">
                                    <span className="text-lg font-semibold">
                                        Linen UI
                                    </span>
                                    <Button size="sm" variant="outline">
                                        Docs
                                    </Button>
                                </div>
                                <AspectRatio
                                    ratio="wide"
                                    className="rounded-xl"
                                >
                                    <Image src={nature(16)} alt="" />
                                </AspectRatio>
                                <p className="text-2xl font-semibold">
                                    Words stay in one column
                                </p>
                                <Skeleton className="h-3 w-full" />
                                <Skeleton className="h-3 w-2/3" />
                            </Container>
                        </div>
                        <Margin />
                    </div>
                </AppWindow>
            </Plane>
        </Scene>
    );
}
