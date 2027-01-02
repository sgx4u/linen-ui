"use client";

import { type JSX, useEffect, useRef, useState } from "react";

/** The least height, so that a menu or a dialog of the demo has room to open. */
const MIN_HEIGHT = 480;
/** The most height. A longer demo scrolls. */
const MAX_HEIGHT = 900;

/**
 * Renders a demo in a frame as wide as another screen, so its styles for that
 * screen apply. The frame is as high as the demo, and one that is too wide for
 * the page is drawn smaller.
 */
export function ExamplePreview({
    element,
    file,
    title,
    width,
}: {
    element: string;
    file: string;
    title: string;
    /** The width of the screen, in pixels. */
    width: number;
}): JSX.Element {
    const [height, setHeight] = useState(MIN_HEIGHT);
    const [scale, setScale] = useState(1);
    const place = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (place.current === null) return undefined;

        const observer = new ResizeObserver(([entry]) => {
            // The border takes a pixel at each side.
            const room = (entry?.contentRect.width ?? width) - 2;
            setScale(Math.min(1, room / width));
        });
        observer.observe(place.current);

        return () => observer.disconnect();
    }, [width]);

    return (
        <div ref={place} className="flex w-full justify-center">
            <div
                className="box-content shrink-0 overflow-hidden rounded-lg border"
                style={{ width: width * scale, height: height * scale }}
            >
                <iframe
                    key={width}
                    src={`/preview/${element}?demo=${file.replace(/\.tsx$/, "")}`}
                    title={`${title}, ${width} pixels wide`}
                    style={{ width, height, transform: `scale(${scale})` }}
                    className="block origin-top-left bg-background"
                    onLoad={(event) => {
                        const page = event.currentTarget.contentDocument?.body;
                        if (page === undefined) return;

                        // The demo comes a moment after the page, and may grow later.
                        new ResizeObserver(() =>
                            setHeight(
                                Math.max(
                                    MIN_HEIGHT,
                                    Math.min(page.scrollHeight, MAX_HEIGHT),
                                ),
                            ),
                        ).observe(page);
                    }}
                />
            </div>
        </div>
    );
}
