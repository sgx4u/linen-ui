import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import {
    MediaPlayer,
    MediaPlayerControls,
    MediaPlayerFullscreen,
    MediaPlayerPlay,
    MediaPlayerSeek,
    MediaPlayerTime,
} from "@/components/ui/media-player";

export function MediaPlayerControlsDemo(): JSX.Element {
    return (
        <MediaPlayer
            label="A short clip"
            src={`${URLS.MEDIA_URLS.SAMPLE}/sample-video.webm`}
            poster={`${URLS.IMAGE_URLS.NATURE}/108.webp`}
            className="max-w-md"
        >
            <MediaPlayerControls>
                <MediaPlayerPlay />
                <MediaPlayerSeek />
                <MediaPlayerTime />
                <MediaPlayerFullscreen />
            </MediaPlayerControls>
        </MediaPlayer>
    );
}
