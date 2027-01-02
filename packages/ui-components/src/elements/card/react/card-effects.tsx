/**
 * The effects of a Card. They are a file of their own, so that every other Card
 * stays free of code in the browser.
 */

import { useEffect, useRef, type ReactElement } from "react";
import type { EffectsByNameType } from "linen-ui/react";
import { beam } from "linen-ui/effects/beam";
import { spotlight } from "linen-ui/effects/spotlight";
import type { CardEffectType } from "../core/card-definition.js";

/** The effects of a Card. An app adds one of its own here. */
const cardEffects: EffectsByNameType<CardEffectType> = { spotlight, beam };

/**
 * Runs effects on the Card around it. It draws nothing that is seen.
 *
 * @example
 * <CardEffects effects={["spotlight"]} />
 */
export function CardEffects({
    effects,
}: {
    /** The names of the effects. */
    readonly effects: readonly CardEffectType[];
}): ReactElement {
    const mark = useRef<HTMLSpanElement>(null);
    // One text, so a new list with the same names starts nothing again.
    const names = effects.join(" ");

    useEffect(() => {
        const card = mark.current?.parentElement as HTMLElement;
        const stops = names
            .split(" ")
            .map((name) => cardEffects[name as CardEffectType](card));

        return () => {
            for (const stop of stops) stop();
        };
    }, [names]);

    return <span ref={mark} data-slot="card-effects" hidden />;
}
