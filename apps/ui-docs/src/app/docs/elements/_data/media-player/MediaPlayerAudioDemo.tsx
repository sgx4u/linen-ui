import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { MediaPlayer } from "@/components/ui/media-player";

export function MediaPlayerAudioDemo(): JSX.Element {
    return (
        <MediaPlayer
            kind="audio"
            label="A calm melody"
            src={`${URLS.MEDIA_URLS.SAMPLE}/sample-melody.wav`}
            className="max-w-lg"
        />
    );
}
