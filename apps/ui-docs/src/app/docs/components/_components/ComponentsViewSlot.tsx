"use client";

import { type JSX, type ReactNode, useState } from "react";

import { useIsBrowser } from "@/app/docs/_utils/useIsBrowser.hook";
import { useComponentsViewStore } from "@/app/_store/components-view.store";

/**
 * The classes that show the right view before React runs, by the marks that the
 * script in the root layout puts on the document.
 */
const FIRST_PAINT_CLASSES = {
    isGrouped: {
        on: "in-data-[components-view=list]:hidden",
        off: "hidden in-data-[components-view=list]:block",
    },
    isListView: {
        on: "hidden in-data-[components-layout=names]:block",
        off: "in-data-[components-layout=names]:hidden",
    },
} as const;

type ComponentsViewSlotPropsType = {
    /** The remembered choice it depends on. */
    choice: keyof typeof FIRST_PAINT_CLASSES;
    /** Returns what to show while the choice is on or off. */
    children: (isOn: boolean) => ReactNode;
};

/**
 * Renders the part of the page that depends on a remembered choice.
 *
 * The page built on the server does not know the choice, so it holds both views.
 * The script in the root layout marks the document before the first paint and the
 * classes show the right one. The other is dropped once React runs.
 */
export function ComponentsViewSlot({
    choice,
    children,
}: ComponentsViewSlotPropsType): JSX.Element {
    const isOn = useComponentsViewStore((state) => state[choice]);
    // The key of the view on the screen stays the same when the choice changes,
    // so the switch keeps its focus and its movement.
    const [isOnAtLoad] = useState(
        () => useComponentsViewStore.getState()[choice],
    );
    const isReady = useIsBrowser();
    const classes = FIRST_PAINT_CLASSES[choice];

    return (
        <>
            {(!isReady || !isOnAtLoad) && (
                <div key="off" className={isReady ? undefined : classes.off}>
                    {children(isReady && isOn)}
                </div>
            )}
            {(!isReady || isOnAtLoad) && (
                <div key="on" className={isReady ? undefined : classes.on}>
                    {children(!isReady || isOn)}
                </div>
            )}
        </>
    );
}
