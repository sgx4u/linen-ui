import type { JSX, SyntheticEvent } from "react";

import { MediaPlayer } from "@/components/ui/media-player";

import { Cursor, FLOAT_SHADOW, nature, Plane, Scene } from "../frame";

/** Shows the player part way through. */
function seek({ currentTarget }: SyntheticEvent<HTMLVideoElement>): void {
    currentTarget.currentTime = currentTarget.duration * 0.4;
}

export default function MediaPlayerScene(): JSX.Element {
    return (
        <Scene photo={124} photoBlur={28}>
            <Plane x={600} y={338} width={540} scale={1.9} tiltY={14}>
                <MediaPlayer
                    label="A tour of the docs"
                    src="/assets/media/sample-video.webm"
                    poster={nature(124)}
                    mediaProps={{ onLoadedMetadata: seek }}
                    className={FLOAT_SHADOW}
                />
            </Plane>
            <Cursor x={520} y={520} />
        </Scene>
    );
}
