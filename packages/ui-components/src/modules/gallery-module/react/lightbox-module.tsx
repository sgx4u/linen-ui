/**
 * The module of the Lightbox: its Parts, arranged from a few Props. It draws one
 * large picture in the middle of the window, with all of them small under it.
 */

import type { ReactElement } from "react";
import {
    LightboxCaption,
    LightboxClose,
    LightboxContent,
    LightboxControls,
    LightboxCounter,
    LightboxFigure,
    LightboxHeader,
    LightboxImage,
    LightboxNext,
    LightboxPrevious,
    LightboxThumbnails,
    Lightbox,
    type GalleryPictureType,
    type LightboxContentPropsType,
    type LightboxLabelsType,
} from "../../../elements/gallery/react/lightbox.js";

/** The Props of a `LightboxModule`: those of a `Lightbox`, and its names. */
export type LightboxModulePropsType = {
    /** The accessible name. */
    readonly label: string;
    /** The pictures, in order. */
    readonly pictures: readonly GalleryPictureType[];
    /** The index of the picture that is shown, or `null` when it is closed. */
    readonly index: number | null;
    /** Runs with the index the user goes to, or `null` when they close it. */
    readonly onIndexChange: (index: number | null) => void;
    /**
     * The names of the buttons.
     * @defaultValue `{ previous: "Previous picture", next: "Next picture", close: "Close", thumbnails: "Thumbnails" }`
     */
    readonly labels?: LightboxLabelsType | undefined;
    /** Props for the `LightboxContent`, such as `className`. */
    readonly contentProps?: LightboxContentPropsType | undefined;
};

/** The names of the buttons in English. */
const english: LightboxLabelsType = {
    previous: "Previous picture",
    next: "Next picture",
    close: "Close",
    thumbnails: "Thumbnails",
};

/**
 * Renders one large picture in the middle of the window, over a dark backdrop,
 * with a button at each side and all the pictures small under it. The arrow keys go
 * to the one before and the one after. Escape and a press beside it close it.
 *
 * @example
 * <LightboxModule
 *     label="The house"
 *     pictures={pictures}
 *     index={index}
 *     onIndexChange={setIndex}
 * />
 * @see {@link Lightbox} Composes the Parts by hand.
 * @see GalleryModule, for the pictures that open it.
 */
export function LightboxModule({
    label,
    pictures,
    index,
    onIndexChange,
    labels = english,
    contentProps,
}: LightboxModulePropsType): ReactElement {
    return (
        <Lightbox
            pictures={pictures}
            index={index}
            onIndexChange={onIndexChange}
        >
            <LightboxContent aria-label={label} {...contentProps}>
                <LightboxHeader>
                    <LightboxCounter />
                    <LightboxClose aria-label={labels.close} />
                </LightboxHeader>
                <LightboxFigure>
                    <LightboxImage />
                    <LightboxControls>
                        <LightboxPrevious aria-label={labels.previous} />
                        <LightboxNext aria-label={labels.next} />
                    </LightboxControls>
                    <LightboxCaption />
                </LightboxFigure>
                <LightboxThumbnails label={labels.thumbnails} />
            </LightboxContent>
        </Lightbox>
    );
}
