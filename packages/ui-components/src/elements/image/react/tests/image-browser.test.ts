import { createElement, createRef } from "react";
import type { ReactElement } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { flushSync } from "react-dom";
import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { Image } from "../image.js";
import { conformanceOf } from "linen-ui";
import { imageDefinition } from "../../core/image-definition.js";
const pixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const broken = "data:image/png;base64,AAAA";

/**
 * Mounts `node` in a new element of the page, returns what `read` finds in
 * it, and unmounts it.
 */
function mounted(node: ReactElement, read: (host: HTMLElement) => unknown) {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(node);
    });

    try {
        return read(host);
    } finally {
        root.unmount();
        host.remove();
    }
}

/** True while the placeholder inside `host` stands for the full image. */
const waiting = (host: HTMLElement) => {
    const full = host.querySelector("img")?.classList;
    const small = host.querySelector("[data-slot=image-placeholder]")?.classList;
    expect(small?.contains("opacity-0")).toBe(!full?.contains("opacity-0"));

    return full?.contains("opacity-0") === true;
};

test("an Image passes the static conformance suite", () => {
    mounted(createElement(Image, { src: pixel, alt: "A pixel" }), (host) => {
        expect(conformanceOf(imageDefinition).run({ root: host })).toEqual([]);
    });

    mounted(createElement(Image, { src: pixel, alt: "" }), (host) => {
        expect(
            conformanceOf(imageDefinition)
                .run({ root: host })
                .map((finding) => finding.code),
        ).toEqual(["missing-name"]);
    });
});

test("the full image fades in over the placeholder once it has loaded", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(
            createElement(Image, {
                // An address no other test file loads: the files share one browser,
                // which would already have the picture.
                src: `${pixel}#image`,
                alt: "A pixel",
                placeholder: broken,
            }),
        );
    });

    try {
        const small = host.querySelector("[data-slot=image-placeholder]") as HTMLElement;
        expect(waiting(host)).toBe(true);
        expect(small.style.backgroundImage).toContain("url(");
        await vi.waitFor(() => {
            expect(waiting(host)).toBe(false);
        });
    } finally {
        root.unmount();
        host.remove();
    }
});

test("the placeholder goes when the full image fails", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(
            createElement(Image, {
                src: broken,
                alt: "Broken",
                placeholder: pixel,
            }),
        );
    });

    try {
        await vi.waitFor(() => {
            expect(waiting(host)).toBe(false);
        });
    } finally {
        root.unmount();
        host.remove();
    }
});

test("an image the browser already has shows at once", async () => {
    const probe = document.createElement("img");
    probe.src = pixel;
    await probe.decode();

    mounted(
        createElement(Image, {
            src: pixel,
            alt: "A pixel",
            placeholder: broken,
        }),
        (host) => {
            expect(waiting(host)).toBe(false);
        },
    );
});

test("a new src starts with the placeholder again", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    /** Renders the Image at `src` with a placeholder that fails to load. */
    const show = (src: string): void => {
        flushSync(() => {
            root.render(
                createElement(Image, { src, alt: "A", placeholder: broken }),
            );
        });
    };

    try {
        show(`${pixel}#one`);
        await vi.waitFor(() => {
            expect(waiting(host)).toBe(false);
        });

        show(`${pixel}#two`);
        expect(waiting(host)).toBe(true);
        await vi.waitFor(() => {
            expect(waiting(host)).toBe(false);
        });
    } finally {
        root.unmount();
        host.remove();
    }
});

test("the box of a placeholder gets the look, and the img the rest", () => {
    const ref = createRef<HTMLImageElement>();
    mounted(
        createElement(Image, {
            src: pixel,
            alt: "A pixel",
            placeholder: broken,
            className: "mine",
            id: "own",
            width: 40,
            ref,
        }),
        (host) => {
            const box = host.firstElementChild as HTMLElement;
            expect(box.classList.contains("mine")).toBe(true);
            expect(box.style.getPropertyValue("--image-width")).toBe("40px");
            expect(ref.current).toBe(host.querySelector("img"));
            expect(ref.current?.id).toBe("own");
            expect(ref.current?.classList.contains("mine")).toBe(false);
            expect(conformanceOf(imageDefinition).run({ root: host })).toEqual(
                [],
            );
        },
    );
});

test("a picture that failed before React took over the page is reported once", async () => {
    const onError = vi.fn();
    const image = (src: string): ReactElement =>
        createElement(Image, { src, alt: "A picture", onError });
    const host = document.createElement("div");
    document.body.append(host);
    host.innerHTML = renderToString(image(broken));
    await vi.waitFor(() => {
        expect(host.querySelector("img")?.complete).toBe(true);
    });
    const root = hydrateRoot(host, image(broken));
    /** What the picture says about itself. */
    const state = () => host.querySelector("img")?.dataset.state;

    try {
        await vi.waitFor(() => {
            expect(state()).toBe("failed");
        });
        flushSync(() => {
            root.render(image(broken));
        });
        await host
            .querySelector("img")
            ?.decode()
            .catch(() => undefined);
        expect(onError).toHaveBeenCalledOnce();

        flushSync(() => {
            root.render(image(pixel));
        });
        await vi.waitFor(() => {
            expect(state()).toBe("loaded");
        });
        expect(onError).toHaveBeenCalledOnce();
    } finally {
        root.unmount();
        host.remove();
    }
});

test("a picture with no size of its own is loaded, also before React", async () => {
    const onError = vi.fn();
    const svg = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"/>')}`;
    const image = createElement(Image, { src: svg, alt: "Empty", onError });
    const host = document.createElement("div");
    document.body.append(host);
    host.innerHTML = renderToString(image);
    await vi.waitFor(() => {
        expect(host.querySelector("img")?.complete).toBe(true);
    });
    const root = hydrateRoot(host, image);

    try {
        await vi.waitFor(() => {
            expect(host.querySelector("img")?.dataset.state).toBe("loaded");
        });
        expect(onError).not.toHaveBeenCalled();
    } finally {
        root.unmount();
        host.remove();
    }
});

test.each(["onLoad", "onError"] as const)(
    "a picture that %s takes away raises no error",
    async (handler) => {
        const host = document.createElement("div");
        document.body.append(host);
        const onUncaughtError = vi.fn();
        const root = createRoot(host, { onUncaughtError });
        const errors = vi.fn();
        window.addEventListener("error", errors);
        const gone = vi.fn(() => {
            flushSync(() => {
                root.render(null);
            });
        });

        try {
            flushSync(() => {
                root.render(
                    createElement(Image, {
                        // An address no other test loads, so it is not there yet.
                        src:
                            handler === "onLoad"
                                ? `${pixel}#${handler}`
                                : broken,
                        alt: "A pixel",
                        [handler]: gone,
                    }),
                );
            });
            await vi.waitFor(() => {
                expect(gone).toHaveBeenCalled();
            });
            expect(host.querySelector("img")).toBeNull();
            expect(errors).not.toHaveBeenCalled();
        } finally {
            window.removeEventListener("error", errors);
            root.unmount();
            host.remove();
        }
    },
);

test("a width with a unit sizes the box as it is", () => {
    mounted(
        createElement(Image, {
            src: pixel,
            alt: "A pixel",
            placeholder: broken,
            width: "50%",
        }),
        (host) => {
            const box = host.firstElementChild as HTMLElement;
            expect(box.style.getPropertyValue("--image-width")).toBe("50%");
        },
    );
});

test.each([
    { name: "without a placeholder", more: {} },
    { name: "with a placeholder", more: { placeholder: pixel } },
])("a picture $name is as wide as its width says", async ({ more }) => {
    const svg = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"/>')}`;
    const image = (props: object): ReactElement =>
        createElement(
            "div",
            { style: { width: 200 } },
            createElement(Image, { src: svg, alt: "A box", ...more, ...props }),
        );
    const { host, redraw } = mount(image({ width: 120, height: 80 }));
    await stylePage();
    await host.querySelector("img")?.decode();
    /** How large the picture is drawn. */
    const size = (): readonly (number | undefined)[] => {
        const box = host.querySelector("img")?.getBoundingClientRect();

        return [box?.width, box?.height].map(
            (side) => side && Math.round(side),
        );
    };
    expect(size()).toEqual([120, 80]);

    redraw(image({ width: 112.5, height: 75 }));
    expect(size()).toEqual([113, 75]);
    redraw(image({ width: "50%" }));
    expect(size()).toEqual([100, 67]);
    // One that is wider than its place shrinks.
    redraw(image({ width: 600 }));
    expect(size()).toEqual([200, 133]);
    redraw(image({ width: 120, style: { width: 60 } }));
    expect(size()).toEqual([60, 40]);
});
