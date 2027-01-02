"use client";

import { useState, type JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Badge } from "@/components/ui/badge";
import { MediaPlayer } from "@/components/ui/media-player";

export function MediaPlayerEventsDemo(): JSX.Element {
    const [status, setStatus] = useState("Not played yet");

    return (
        <div className="grid w-full max-w-lg justify-items-center gap-3">
            <MediaPlayer
                kind="audio"
                label="Docs chime"
                mediaProps={{
                    onPlay: () => {
                        setStatus("Playing");
                    },
                    onPause: () => {
                        setStatus("Paused");
                    },
                    onEnded: () => {
                        setStatus("Listened to the end");
                    },
                }}
            >
                <source
                    src={`${URLS.MEDIA_URLS.SAMPLE}/sample-melody.wav`}
                    type="audio/wav"
                />
            </MediaPlayer>
            <Badge variant="secondary" aria-live="polite">
                {status}
            </Badge>
        </div>
    );
}
