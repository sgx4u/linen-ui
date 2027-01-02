import type { JSX } from "react";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
    Carousel,
    CarouselContent,
    CarouselDots,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { Image } from "@/components/ui/image";

import { Cursor, nature, Panel, Plane, Scene } from "../frame";

const PICTURES = [117, 45, 38, 69, 16];

export default function CarouselScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={8} pattern="rings">
            <Plane x={600} y={338} width={620} scale={1.65}>
                <Panel className="p-4">
                    <Carousel
                        label="Pictures"
                        count={PICTURES.length}
                        perView={1.3}
                    >
                        <CarouselContent>
                            {PICTURES.map((picture) => (
                                <CarouselItem key={picture}>
                                    <AspectRatio
                                        ratio="video"
                                        className="rounded-xl"
                                    >
                                        <Image src={nature(picture)} alt="" />
                                    </AspectRatio>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <div className="mbs-3 flex items-center justify-between">
                            <CarouselPrevious className="m-0" />
                            <CarouselDots className="pt-0" />
                            <CarouselNext className="m-0" />
                        </div>
                    </Carousel>
                </Panel>
            </Plane>
            <Cursor x={1050} y={592} />
        </Scene>
    );
}
