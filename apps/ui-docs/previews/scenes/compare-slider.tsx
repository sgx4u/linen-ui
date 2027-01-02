import type { JSX } from "react";

import { CompareSlider } from "@/components/ui/compare-slider";
import { Image } from "@/components/ui/image";

import { Cursor, FLOAT_SHADOW, nature, Plane, Scene } from "../frame";

export default function CompareSliderScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={6} pattern="lines">
            <Plane x={600} y={338} width={620} scale={1.7} rotate={-4}>
                <CompareSlider
                    label="Grayscale and color"
                    before={
                        <Image
                            src={nature(148)}
                            alt=""
                            className="aspect-video w-full grayscale"
                        />
                    }
                    after={
                        <Image
                            src={nature(148)}
                            alt=""
                            className="aspect-video w-full"
                        />
                    }
                    beforeLabel="Before"
                    afterLabel="After"
                    defaultValue={52}
                    className={FLOAT_SHADOW}
                />
            </Plane>
            <Cursor x={630} y={350} size={64} />
        </Scene>
    );
}
