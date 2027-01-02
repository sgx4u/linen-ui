import type { JSX } from "react";

import { Image } from "@/components/ui/image";

import { FLOAT_SHADOW, nature, Plane, Scene } from "../frame";

export default function ImageScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={7} pattern="dots">
            <Plane x={185} y={300} scale={1.5} rotate={-9}>
                <Image
                    src={nature(137)}
                    alt=""
                    loading="eager"
                    className={`h-72 w-52 rounded-t-full rounded-b-3xl ${FLOAT_SHADOW}`}
                />
            </Plane>
            <Plane x={1020} y={385} scale={1.5} rotate={8}>
                <Image
                    src={nature(87)}
                    alt=""
                    loading="eager"
                    className={`size-60 rounded-ss-[40%] rounded-ee-[40%] ${FLOAT_SHADOW}`}
                />
            </Plane>
            <Plane x={600} y={338} scale={1.8}>
                <figure
                    className={`rounded-3xl border bg-card p-3 ${FLOAT_SHADOW}`}
                >
                    <Image
                        src={nature(28)}
                        alt="A butterfly on orange marigolds"
                        loading="eager"
                        className="h-60 w-88 rounded-2xl"
                    />
                    <figcaption className="pbs-3 pbe-1 text-center font-medium">
                        A butterfly on marigolds
                    </figcaption>
                </figure>
            </Plane>
            <Plane x={895} y={145} scale={1.5}>
                <Image
                    src={nature(13)}
                    alt=""
                    loading="eager"
                    className={`size-32 rounded-full ${FLOAT_SHADOW}`}
                />
            </Plane>
        </Scene>
    );
}
