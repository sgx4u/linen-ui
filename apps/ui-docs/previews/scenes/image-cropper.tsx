import type { JSX } from "react";

import {
    ImageCropper,
    ImageCropperArea,
    ImageCropperPreview,
    ImageCropperZoom,
} from "@/components/ui/image-cropper";

import { Cursor, nature, Panel, Plane, Scene } from "../frame";

export default function ImageCropperScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={4} pattern="lines">
            <Plane x={600} y={338} scale={1.75}>
                <Panel className="w-160">
                    <ImageCropper
                        src={nature(28)}
                        alt="A butterfly on marigolds"
                        aspect={1}
                        defaultZoom={1.3}
                        defaultCrop={{
                            x: 0.3,
                            y: 0.18,
                            width: 0.38,
                            height: 0.56,
                        }}
                        className="grid grid-cols-[1fr_10rem] items-center gap-4"
                    >
                        <ImageCropperArea />
                        <div className="space-y-4">
                            <ImageCropperPreview className="w-full" />
                            <ImageCropperZoom />
                        </div>
                    </ImageCropper>
                </Panel>
            </Plane>
            <Cursor x={600} y={330} size={56} />
        </Scene>
    );
}
