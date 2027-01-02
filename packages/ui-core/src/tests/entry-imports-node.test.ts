import { expect, test, vi } from "vitest";

const entries = [
    "../index.js",
    "../behaviors/index.js",
    "../definitions/index.js",
    "../page/index.js",
    "../agent/index.js",
    "../effects/beam.js",
    "../effects/bounce.js",
    "../effects/confetti.js",
    "../effects/glow.js",
    "../effects/magnet.js",
    "../effects/ripple.js",
    "../effects/shine.js",
    "../effects/spotlight.js",
    "../effects/squish.js",
    "../effects/stagger.js",
    "../effects/tilt.js",
    "./components.js",
] as const;

const browserGlobals = [
    "document",
    "window",
    "self",
    "navigator",
    "localStorage",
    "sessionStorage",
    "matchMedia",
    "requestAnimationFrame",
    "ResizeObserver",
    "MutationObserver",
    "IntersectionObserver",
    "HTMLElement",
    "Element",
    "Node",
    "customElements",
    "getComputedStyle",
    "location",
    "history",
    "screen",
    "devicePixelRatio",
    "innerWidth",
    "addEventListener",
    "CSS",
    "HTMLDialogElement",
    "ShadowRoot",
    "Event",
    "CustomEvent",
    "KeyboardEvent",
] as const;

// On a cold cache a busy computer needs longer than the usual five seconds to
// read all the files of an entry.
test.each(entries)(
    "importing %s reads no browser global",
    { timeout: 30_000 },
    async (entry) => {
        const touched: string[] = [];
        const saved = new Map(
            browserGlobals.map((name) => [
                name,
                Object.getOwnPropertyDescriptor(globalThis, name),
            ]),
        );

        for (const name of browserGlobals) {
            Object.defineProperty(globalThis, name, {
                configurable: true,
                get() {
                    touched.push(name);
                    return undefined;
                },
            });
        }

        vi.resetModules();

        try {
            await import(/* @vite-ignore */ entry);
        } finally {
            for (const [name, descriptor] of saved) {
                if (descriptor === undefined) {
                    Reflect.deleteProperty(globalThis, name);
                } else {
                    Object.defineProperty(globalThis, name, descriptor);
                }
            }
        }

        expect(touched).toEqual([]);
    },
);
