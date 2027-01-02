import type { JSX } from "react";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";

import { FLOAT_SHADOW, nature, Plane, Scene } from "../frame";

const FRAMES = [
    {
        ratio: "portrait",
        label: "3:4",
        picture: 44,
        x: 252,
        y: 338,
        width: 340,
    },
    { ratio: "video", label: "16:9", picture: 103, x: 780, y: 185, width: 560 },
    { ratio: "square", label: "1:1", picture: 26, x: 612, y: 508, width: 260 },
    { ratio: "wide", label: "21:9", picture: 110, x: 966, y: 466, width: 390 },
] as const;

export default function AspectRatioScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={2} pattern="grid">
            {FRAMES.map(({ ratio, label, picture, x, y, width }) => (
                <Plane key={ratio} x={x} y={y} width={width / 2} scale={2}>
                    <AspectRatio
                        ratio={ratio}
                        className={`relative rounded-lg ${FLOAT_SHADOW}`}
                    >
                        <img
                            src={nature(picture)}
                            alt=""
                            className="size-full object-cover"
                        />
                        <Badge
                            size="xl"
                            className="absolute inset-0 m-auto size-fit bg-light text-dark"
                        >
                            {label}
                        </Badge>
                    </AspectRatio>
                </Plane>
            ))}
        </Scene>
    );
}
