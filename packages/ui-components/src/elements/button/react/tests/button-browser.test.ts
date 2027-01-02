import {
    act,
    createElement,
    createRef,
    type ComponentProps,
    type FormEvent,
    type MouseEvent as ReactMouseEvent,
    type ReactElement,
} from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { Link } from "../../../link/react/link.js";
import { Button } from "../button.js";
import { cn, conformanceOf } from "linen-ui";
import {
    buttonClassName,
    buttonDefinition,
} from "../../core/button-definition.js";
import { draw, sentence } from "../../../../tests/core/draw.js";

/** Mounts `node` in a new element of the page and returns that element. */
function render(node: ReturnType<typeof createElement>): HTMLElement {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(node);
    });
    return host;
}

test("the button conformance suite passes, and a nameless Button is reported", () => {
    const named = render(createElement(Button, { children: "Save" }));
    const unnamed = render(createElement(Button, { children: " " }));

    try {
        expect(conformanceOf(buttonDefinition).run({ root: named })).toEqual(
            [],
        );
        expect(conformanceOf(buttonDefinition).run({ root: unnamed })).toEqual([
            {
                code: "missing-name",
                message: "Button: an accessible name is required.",
            },
        ]);
    } finally {
        named.remove();
        unnamed.remove();
    }
});

test("Press runs from a click, and asChild keeps it on the child", () => {
    let pressed = 0;
    const host = render(
        createElement(Button, {
            onClick: () => {
                pressed += 1;
            },
            children: "Save",
        }),
    );

    const button = host.querySelector("button");
    expect(button).not.toBeNull();
    button?.click();
    expect(pressed).toBe(1);

    const quiet = render(createElement(Button, { children: "Quiet" }));
    quiet.querySelector("button")?.click();

    let childPressed = 0;
    const slotted = render(
        createElement(
            Button,
            {
                asChild: true,
                onClick: () => {
                    childPressed += 1;
                },
            },
            createElement("span", null, "Save"),
        ),
    );

    const link = slotted.querySelector("span");
    expect(link).not.toBeNull();

    link?.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    link?.dispatchEvent(
        new KeyboardEvent("keyup", { key: "Enter", bubbles: true }),
    );
    link?.dispatchEvent(
        new PointerEvent("pointerup", { pointerType: "mouse", bubbles: true }),
    );

    expect(childPressed).toBe(1);

    host.remove();
    quiet.remove();
    slotted.remove();
});

test("a ref receives the button, and with asChild it receives the child", () => {
    const own = createRef<HTMLElement>();
    const child = createRef<HTMLElement>();
    const plain = render(createElement(Button, { ref: own, children: "Save" }));
    const slotted = render(
        createElement(
            Button,
            { ref: child, asChild: true },
            createElement("a", { href: "/save" }, "Save"),
        ),
    );

    try {
        expect(own.current).toBe(plain.querySelector("button"));
        expect(child.current).toBe(slotted.querySelector("a"));
    } finally {
        plain.remove();
        slotted.remove();
    }
});

test("a pending press is stopped when the Button leaves the page, not when it renders again", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    /** A Button named `label` whose press never settles. */
    const button = (label: string): ReturnType<typeof createElement> =>
        createElement(Button, {
            onClick: () =>
                new Promise<void>(() => {
                    // Never settles, so the press stays pending.
                }),
            children: label,
        });

    act(() => {
        root.render(button("Save"));
    });
    host.querySelector("button")?.click();
    const region = document.querySelector("[data-press-busy]");
    expect(region?.isConnected).toBe(true);

    act(() => {
        root.render(button("Save again"));
    });
    expect(region?.isConnected).toBe(true);

    act(() => {
        root.unmount();
    });
    expect(region?.isConnected).toBe(false);
    host.remove();
});

test("a Button around an anchor stays a link: no role, and Enter is not cancelled", () => {
    const host = render(
        createElement(
            Button,
            { asChild: true },
            createElement("a", { href: "/save" }, "Save"),
        ),
    );

    try {
        const link = host.querySelector("a");
        expect(link?.hasAttribute("role")).toBe(false);

        const enter = new KeyboardEvent("keydown", {
            key: "Enter",
            bubbles: true,
            cancelable: true,
        });
        link?.dispatchEvent(enter);
        expect(enter.defaultPrevented).toBe(false);
    } finally {
        host.remove();
    }
});

test("a press that is blocked also loses its native default", () => {
    let submitted = 0;
    /**
     * Settles the press of the Slow Button. It does nothing until that press.
     */
    let release: () => void = () => undefined;
    const form = document.createElement("form");
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        submitted += 1;
    });
    document.body.append(form);
    const root = createRoot(form);
    flushSync(() => {
        root.render(
            createElement(
                "div",
                null,
                createElement(Button, {
                    label: "Slow",
                    onClick: () =>
                        new Promise<void>((resolve) => {
                            release = resolve;
                        }),
                }),
                createElement(
                    Button,
                    { asChild: true, disabled: true },
                    createElement("a", { href: "#blocked" }, "Off"),
                ),
            ),
        );
    });

    try {
        const slow = form.querySelector("button") as HTMLButtonElement;
        // A native button of type `button` does not submit, so the
        // check is on the cancelled click itself.
        slow.click();
        const again = new MouseEvent("click", {
            bubbles: true,
            cancelable: true,
        });
        slow.dispatchEvent(again);
        expect(again.defaultPrevented).toBe(true);
        release();

        const off = form.querySelector("a") as HTMLAnchorElement;
        const blocked = new MouseEvent("click", {
            bubbles: true,
            cancelable: true,
        });
        off.dispatchEvent(blocked);
        expect(blocked.defaultPrevented).toBe(true);
        expect(submitted).toBe(0);
    } finally {
        root.unmount();
        form.remove();
    }
});

test("a Button is a plain button in a form unless its type says otherwise", () => {
    const sent: string[] = [];
    /**
     * A form with one Button of `type`. It adds to `sent` what the form and the
     * Button do.
     */
    const form = (type?: "submit" | "reset") =>
        createElement(
            "form",
            {
                onSubmit(event: { preventDefault(): void }) {
                    event.preventDefault();
                    sent.push("submit");
                },
                onReset() {
                    sent.push("reset");
                },
            },
            createElement(
                Button,
                {
                    ...(type === undefined ? {} : { type }),
                    onClick: () => {
                        sent.push("press");
                    },
                },
                "Go",
            ),
        );
    /**
     * Presses the Button inside `host` and then removes `host` from the page.
     */
    const click = (host: HTMLElement): void => {
        flushSync(() => {
            host.querySelector("button")?.click();
        });
        host.remove();
    };

    click(render(form()));
    expect(sent).toEqual(["press"]);

    click(render(form("submit")));
    expect(sent).toEqual(["press", "press", "submit"]);

    click(render(form("reset")));
    expect(sent).toEqual(["press", "press", "submit", "press", "reset"]);
});

/** A link as a router draws it: it goes to `to`, unless the click was prevented. */
function RouterLink({
    to,
    onClick,
    ...props
}: ComponentProps<"a"> & { readonly to: string }): ReactElement {
    return createElement("a", {
        ...props,
        href: `#${to}`,
        onClick(event: ReactMouseEvent<HTMLAnchorElement>) {
            onClick?.(event);
            if (!event.defaultPrevented) visited.push(to);
            event.preventDefault();
        },
    });
}
/** Where the router links were followed to. */
const visited: string[] = [];

/** A Component that draws a link and says so in no prop. */
const HomeLink = (props: ComponentProps<"a">): ReactElement =>
    createElement(RouterLink, { ...props, to: "home" });

test("a Button around a Component that draws a link is followed by Enter, once a press", async () => {
    visited.length = 0;
    let pressed = 0;
    /** Never settles, so the first press stays pending. */
    const onClick = (): Promise<void> => {
        pressed += 1;

        return new Promise(() => undefined);
    };
    const host = render(
        createElement(
            "div",
            null,
            createElement(
                Button,
                { asChild: true, onClick },
                createElement(RouterLink, { to: "docs" }, "Docs"),
            ),
            createElement(
                Button,
                { asChild: true, onClick },
                createElement(HomeLink, null, "Home"),
            ),
        ),
    );

    try {
        const [docs, home] = host.querySelectorAll("a");
        expect(docs?.hasAttribute("role")).toBe(false);

        docs?.focus();
        await userEvent.keyboard("{Enter}");
        home?.focus();
        await userEvent.keyboard("{Enter}");
        expect(visited).toEqual(["docs", "home"]);
        expect(pressed).toBe(2);

        // The first press is pending: a second does not go there again.
        docs?.click();
        expect(visited).toEqual(["docs", "home"]);
        expect(pressed).toBe(2);
    } finally {
        host.remove();
    }
});

test("a Button around a button does by key what it does by click", async () => {
    const heard: string[] = [];
    /** A button of the app, which a Button cannot see from outside. */
    const OwnButton = (props: ComponentProps<"button">): ReactElement =>
        createElement("button", props);
    const host = render(
        createElement(
            "form",
            {
                onSubmit(event: FormEvent) {
                    event.preventDefault();
                    heard.push("submit");
                },
            },
            ["button", OwnButton].map((child, key) =>
                createElement(
                    Button,
                    {
                        key,
                        asChild: true,
                        onClick: () => void heard.push("press"),
                    },
                    createElement(child, {
                        type: "submit",
                        onClick: () => heard.push("click"),
                    }),
                ),
            ),
            createElement(
                Button,
                { asChild: true, disabled: true },
                createElement(
                    "button",
                    { onClick: () => heard.push("disabled") },
                    "Off",
                ),
            ),
        ),
    );

    try {
        const [literal, own, off] = host.querySelectorAll("button");
        for (const button of [literal, own]) {
            for (const key of ["{Enter}", " "]) {
                heard.length = 0;
                button?.focus();
                await userEvent.keyboard(key);
                expect(heard).toEqual(["click", "press", "submit"]);
            }
        }

        heard.length = 0;
        off?.click();
        expect(heard).toEqual([]);
    } finally {
        host.remove();
    }
});

test.each([
    ["Button", createElement(Button, { onClick: never }, "Save")],
    ["Link", createElement(Link, { href: "#", onClick: never }, "Save")],
])("a %s that is still pending after a second says Busy", (_, element) => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const host = render(element);

    try {
        (host.firstElementChild as HTMLElement).click();
        expect(host.firstElementChild?.ariaBusy).toBe("true");
        vi.advanceTimersByTime(999);
        expect(host.textContent).toBe("Save");
        vi.advanceTimersByTime(1);
        expect(host.textContent).toBe("SaveBusy");
    } finally {
        vi.useRealTimers();
        host.remove();
    }
});

test("busyLabel is what a pending Button says", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const host = render(
        createElement(Button, { onClick: never, busyLabel: "Saving" }, "Save"),
    );

    try {
        host.querySelector("button")?.click();
        vi.advanceTimersByTime(1000);
        expect(host.textContent).toBe("SaveSaving");
    } finally {
        vi.useRealTimers();
        host.remove();
    }
});

test("a disabled Button that keeps the focus still runs no press", () => {
    const onClick = vi.fn();
    const host = render(
        createElement(
            Button,
            { disabled: true, focusableWhenDisabled: true, onClick },
            "Next",
        ),
    );

    try {
        const button = host.querySelector("button");
        button?.focus();
        button?.click();
        expect(document.activeElement).toBe(button);
        expect(onClick).not.toHaveBeenCalled();
    } finally {
        host.remove();
    }
});

test.each([
    ["xs", "icon-xs", 28],
    ["sm", "icon-sm", 32],
    ["md", "icon", 40],
    ["lg", "icon-lg", 48],
    ["xl", "icon-xl", 56],
] as const)(
    "a Button of the size %s is as high as the square %s",
    (size, icon, height) => {
        for (const variant of ["primary", "outline"] as const) {
            const words = draw(
                `<button data-target class="${buttonClassName({ variant, size })}">Save</button>`,
            );
            expect(words.offsetHeight).toBe(height);

            const square = draw(
                `<button data-target class="${buttonClassName({ variant, size: icon })}"><svg width="16" height="16"></svg></button>`,
            );
            expect([square.offsetWidth, square.offsetHeight]).toEqual([
                height,
                height,
            ]);
        }
    },
);

test("the words stay on one line, unless the app lets them wrap", () => {
    const button = buttonClassName({ variant: "primary", size: "md" });
    const own = draw(
        `<button data-target class="${button}">${sentence}</button>`,
    );
    expect(own.offsetHeight).toBe(40);

    const wrapped = draw(
        `<button data-target class="${cn(button, "h-auto shrink whitespace-normal wrap-anywhere")}">${sentence}</button>`,
    );
    expect(wrapped.offsetHeight).toBeGreaterThan(40);
    expect(wrapped.offsetWidth).toBeLessThanOrEqual(320);
});

/** A press that never ends. */
function never(): Promise<void> {
    return new Promise(() => undefined);
}
