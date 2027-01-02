import { createElement, createRef } from "react";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { Link } from "../link.js";
import { conformanceOf } from "linen-ui";
import { linkDefinition } from "../../core/link-definition.js";
/** Mounts `node` in a new host on the page; the caller removes the host. */
function render(node: ReactElement): HTMLElement {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(node);
    });
    return host;
}

/** Runs the Link conformance suite on `node`, then removes its host. */
function findings(node: ReactElement): readonly unknown[] {
    const host = render(node);

    try {
        return conformanceOf(linkDefinition).run({ root: host });
    } finally {
        host.remove();
    }
}

test("the link conformance suite passes, and a nameless Link is reported", () => {
    expect(findings(createElement(Link, { href: "/docs" }, "Docs"))).toEqual(
        [],
    );
    expect(
        findings(createElement(Link, { href: "/docs", label: "Docs" })),
    ).toEqual([]);
    expect(
        findings(createElement(Link, { href: "/", "aria-label": "Home" })),
    ).toEqual([]);
    expect(
        findings(
            createElement(
                Link,
                { href: "/docs", disabled: true, active: true },
                "Docs",
            ),
        ),
    ).toEqual([]);
    expect(
        findings(
            createElement(
                Link,
                { asChild: true },
                createElement("a", { href: "/docs" }, "Docs"),
            ),
        ),
    ).toEqual([]);

    expect(findings(createElement(Link, { href: "/docs" }, " "))).toEqual([
        {
            code: "missing-name",
            message: "Link: an accessible name is required.",
        },
    ]);
});

test("a click and Enter each run Press once, and the browser still follows", async () => {
    let pressed = 0;
    const host = render(
        createElement(
            Link,
            {
                href: "#link-target",
                onClick: () => {
                    pressed += 1;
                },
            },
            "Docs",
        ),
    );

    try {
        const link = host.querySelector("a");
        expect(link).not.toBeNull();

        let prevented = true;
        host.addEventListener("click", (event) => {
            prevented = event.defaultPrevented;
        });

        link?.click();
        expect(pressed).toBe(1);
        expect(prevented).toBe(false);
        expect(location.hash).toBe("#link-target");

        history.replaceState(null, "", location.pathname + location.search);
        link?.focus();
        expect(document.activeElement).toBe(link);
        await userEvent.keyboard("{Enter}");
        expect(pressed).toBe(2);
        expect(location.hash).toBe("#link-target");
    } finally {
        history.replaceState(null, "", location.pathname + location.search);
        host.remove();
    }
});

test("a Link with no onClick is followed all the same", () => {
    const host = render(createElement(Link, { href: "#quiet" }, "Docs"));

    try {
        host.querySelector("a")?.click();
        expect(location.hash).toBe("#quiet");
    } finally {
        history.replaceState(null, "", location.pathname + location.search);
        host.remove();
    }
});

test("a click with Ctrl does not run onClick", () => {
    const onClick = vi.fn();
    const host = render(createElement(Link, { href: "#tab", onClick }, "Docs"));
    let prevented = true;
    host.addEventListener("click", (event) => {
        prevented = event.defaultPrevented;
        // Keeps the test on its page.
        event.preventDefault();
    });

    try {
        host.querySelector("a")?.dispatchEvent(
            new MouseEvent("click", {
                bubbles: true,
                cancelable: true,
                ctrlKey: true,
            }),
        );
        expect(onClick).not.toHaveBeenCalled();
        expect(prevented).toBe(false);
    } finally {
        host.remove();
    }
});

test("a disabled Link cannot be activated by a click or a key", async () => {
    let pressed = 0;
    const host = render(
        createElement(
            Link,
            {
                href: "#never",
                disabled: true,
                onClick: () => {
                    pressed += 1;
                },
            },
            "Docs",
        ),
    );

    try {
        const link = host.querySelector("a");
        expect(link).not.toBeNull();
        expect(link?.hasAttribute("href")).toBe(false);
        expect(link?.getAttribute("role")).toBe("link");
        expect(link?.getAttribute("aria-disabled")).toBe("true");
        expect(link?.hasAttribute("disabled")).toBe(false);
        expect(link?.getAttribute("tabindex")).toBe("-1");

        link?.click();
        link?.focus();
        expect(document.activeElement).toBe(link);
        await userEvent.keyboard("{Enter}");
        link?.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
        );
        link?.dispatchEvent(
            new KeyboardEvent("keydown", { key: " ", bubbles: true }),
        );
        link?.dispatchEvent(
            new KeyboardEvent("keyup", { key: " ", bubbles: true }),
        );

        expect(pressed).toBe(0);
        expect(location.hash).toBe("");
    } finally {
        host.remove();
    }
});

test("asChild keeps Press on the child, and a ref receives the link", () => {
    let pressed = 0;
    const own = createRef<HTMLElement>();
    const child = createRef<HTMLElement>();
    const plain = render(
        createElement(Link, { ref: own, href: "/docs" }, "Docs"),
    );
    const slotted = render(
        createElement(
            Link,
            {
                ref: child,
                asChild: true,
                onClick: () => {
                    pressed += 1;
                },
            },
            createElement("a", { href: "#child" }, "Docs"),
        ),
    );

    try {
        expect(own.current).toBe(plain.querySelector("a"));
        expect(child.current).toBe(slotted.querySelector("a"));
        expect(slotted.querySelectorAll("a")).toHaveLength(1);

        child.current?.click();
        expect(pressed).toBe(1);
        expect(location.hash).toBe("#child");
    } finally {
        history.replaceState(null, "", location.pathname + location.search);
        plain.remove();
        slotted.remove();
    }
});

test("a second click while the promise of onClick is not kept does nothing", async () => {
    let done = (): void => undefined;
    const onClick = vi.fn(
        () =>
            new Promise<void>((resolve) => {
                done = resolve;
            }),
    );
    const host = render(
        createElement(Link, { href: "#busy", onClick }, "Docs"),
    );
    const link = host.querySelector("a") as HTMLAnchorElement;

    try {
        link.click();
        expect(location.hash).toBe("#busy");

        history.replaceState(null, "", location.pathname + location.search);
        link.click();
        expect(onClick).toHaveBeenCalledOnce();
        expect(location.hash).toBe("");

        done();
        await vi.waitFor(() => {
            link.click();
            expect(onClick).toHaveBeenCalledTimes(2);
        });
    } finally {
        history.replaceState(null, "", location.pathname + location.search);
        host.remove();
    }
});

test("a plain click on a Link to a new tab runs onClick", () => {
    const onClick = vi.fn((event: { preventDefault: () => void }) => {
        // Keeps the test in its tab.
        event.preventDefault();
    });
    const host = render(
        createElement(
            Link,
            { href: "#tab", target: "_blank", onClick },
            "Docs",
        ),
    );

    try {
        host.querySelector("a")?.click();
        expect(onClick).toHaveBeenCalledOnce();
    } finally {
        host.remove();
    }
});
