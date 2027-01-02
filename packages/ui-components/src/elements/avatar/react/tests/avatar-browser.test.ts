import { createElement } from "react";
import type { ReactElement } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { conformanceOf } from "linen-ui";
import { avatarDefinition } from "../../core/avatar-definition.js";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar.js";
import { AvatarModule } from "../../../../modules/avatar-module/react/avatar-module.js";

const pixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const broken = "data:image/png;base64,AAAA";

/**
 * Mounts `node` in a new element of the page. `done` unmounts it and removes
 * the element.
 */
function drawn(node: ReactElement): {
    readonly host: HTMLElement;
    readonly done: () => void;
} {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(node);
    });

    return {
        host,
        done() {
            root.unmount();
            host.remove();
        },
    };
}

/** The words of the fallback inside `host`, or `null` when none is drawn. */
const fallbackText = (host: HTMLElement) =>
    host.querySelector("span span")?.textContent ?? null;

test("an Avatar passes the static conformance suite", () => {
    const { host, done } = drawn(
        createElement(AvatarModule, { name: "Ada Lovelace", src: pixel }),
    );

    try {
        expect(conformanceOf(avatarDefinition).run({ root: host })).toEqual([]);
    } finally {
        done();
    }
});

test("the fallback shows until the image has loaded, then the image does", async () => {
    const { host, done } = drawn(
        createElement(AvatarModule, {
            name: "Ada Lovelace",
            // An address no other test file loads: the files share one browser,
            // which would already have the picture.
            src: `${pixel}#avatar`,
        }),
    );

    try {
        expect(fallbackText(host)).toBe("AL");
        expect(host.querySelector("img")?.className).toContain("opacity-0");

        await vi.waitFor(() => {
            expect(fallbackText(host)).toBeNull();
        });

        expect(host.querySelector("img")?.className).not.toContain("opacity-0");
    } finally {
        done();
    }
});

test("the fallback stays, and the image goes, when the image fails", async () => {
    const { host, done } = drawn(
        createElement(AvatarModule, { name: "Ada Lovelace", src: broken }),
    );

    try {
        await vi.waitFor(() => {
            expect(host.querySelector("img")).toBeNull();
        });

        expect(fallbackText(host)).toBe("AL");
    } finally {
        done();
    }
});

test("an Avatar with no src shows its initials", () => {
    const { host, done } = drawn(
        createElement(AvatarModule, { name: "Grace Hopper" }),
    );

    try {
        expect(host.querySelector("img")).toBeNull();
        expect(fallbackText(host)).toBe("GH");
    } finally {
        done();
    }
});

test("an image the browser already has shows as soon as it is drawn", async () => {
    const probe = document.createElement("img");
    probe.src = pixel;
    await probe.decode();

    const { host, done } = drawn(
        createElement(AvatarModule, { name: "Ada Lovelace", src: pixel }),
    );

    try {
        expect(fallbackText(host)).toBeNull();
    } finally {
        done();
    }
});

test("a new good src shows after a failed one, and a bad one falls back after a load", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    /** An Avatar composed by hand, with its picture at `src`. */
    const tree = (src: string): ReactElement =>
        createElement(
            Avatar,
            null,
            createElement(AvatarImage, { src, alt: "Ada" }),
            createElement(AvatarFallback, null, "AL"),
        );
    /** Renders the Avatar with its picture at `src`, at once. */
    const show = (src: string): void => {
        flushSync(() => {
            root.render(tree(src));
        });
    };

    try {
        show(broken);
        await vi.waitFor(() => {
            expect(host.querySelector("img")).toBeNull();
        });

        show(`${pixel}#next`);
        await vi.waitFor(() => {
            expect(fallbackText(host)).toBeNull();
        });
        expect(host.querySelector("img")).not.toBeNull();

        show(`${broken}#again`);
        await vi.waitFor(() => {
            expect(host.querySelector("img")).toBeNull();
        });
        expect(fallbackText(host)).toBe("AL");
    } finally {
        root.unmount();
        host.remove();
    }
});

test("the fallback shows again when the picture is taken out of the Avatar", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    /** Renders an Avatar, with a picture in it or without. */
    const show = (picture: boolean): void => {
        flushSync(() => {
            root.render(
                createElement(
                    Avatar,
                    null,
                    picture &&
                        createElement(AvatarImage, { src: pixel, alt: "Ada" }),
                    createElement(AvatarFallback, null, "AL"),
                ),
            );
        });
    };

    try {
        show(true);
        await vi.waitFor(() => {
            expect(fallbackText(host)).toBeNull();
        });

        show(false);
        expect(fallbackText(host)).toBe("AL");
    } finally {
        root.unmount();
        host.remove();
    }
});

test("a picture that failed or loaded before React took over the page counts as such", async () => {
    // An SVG with no size of its own can have a natural width of 0.
    const sizeless = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'/>";

    for (const [src, shown] of [
        [broken, "AL"],
        [pixel, null],
        [sizeless, null],
    ] as const) {
        const avatar = createElement(AvatarModule, {
            name: "Ada Lovelace",
            src,
        });
        const host = document.createElement("div");
        host.innerHTML = renderToString(avatar);
        document.body.append(host);
        const picture = host.querySelector("img") as HTMLImageElement;
        await new Promise((resolve) => {
            picture.addEventListener("load", resolve);
            picture.addEventListener("error", resolve);
        });
        const root = hydrateRoot(host, avatar);

        try {
            await vi.waitFor(() => {
                expect(host.querySelector("img") === null).toBe(shown !== null);
                expect(fallbackText(host)).toBe(shown);
            });
        } finally {
            root.unmount();
            host.remove();
        }
    }
});

test("the picture runs the handlers of the caller and gives its ref the element", async () => {
    const onLoad = vi.fn();
    const onError = vi.fn();
    let element: HTMLImageElement | null = null;
    const loads = drawn(
        createElement(
            Avatar,
            null,
            createElement(AvatarImage, {
                alt: "Ada",
                src: `${pixel}#loads`,
                onLoad,
                ref(node: HTMLImageElement | null) {
                    element = node;
                },
            }),
        ),
    );
    const fails = drawn(
        createElement(
            Avatar,
            null,
            createElement(AvatarImage, {
                alt: "Ada",
                src: `${broken}#fails`,
                onError,
            }),
        ),
    );

    try {
        expect(element).toBe(loads.host.querySelector("img"));
        await vi.waitFor(() => {
            expect(onLoad).toHaveBeenCalled();
            expect(onError).toHaveBeenCalled();
        });
    } finally {
        loads.done();
        fails.done();
    }
});
