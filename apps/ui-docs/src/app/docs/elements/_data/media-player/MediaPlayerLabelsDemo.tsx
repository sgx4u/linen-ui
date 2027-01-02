import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { MediaPlayer } from "@/components/ui/media-player";

export function MediaPlayerLabelsDemo(): JSX.Element {
    return (
        <MediaPlayer
            kind="audio"
            lang="es"
            label="Una melodía tranquila"
            src={`${URLS.MEDIA_URLS.SAMPLE}/sample-melody.wav`}
            className="max-w-lg"
            labels={{
                play: "Reproducir",
                pause: "Pausar",
                seek: "Buscar",
                mute: "Silenciar",
                unmute: "Activar sonido",
                volume: "Volumen",
                speed: "Velocidad",
                loading: "Cargando",
                error: "No se puede reproducir este archivo.",
            }}
        />
    );
}
