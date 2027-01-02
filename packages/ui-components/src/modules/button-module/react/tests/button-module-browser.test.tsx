import { afterEach, expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { playButtonMotion } from "../../core/button-motion.js";
import { ButtonModule, type ButtonModulePropsType } from "../button-module.js";

afterEach(() => {
    vi.restoreAllMocks();
});

/** What is in the place of the icon or before the words, or `null`. */
const mark = (name: string): Element | null =>
    document.querySelector(`[data-slot=loading-button-${name}]`);
/** The tick over an icon while it shows, or `null`. */
const tick = (): Element | null =>
    document.querySelector("[data-slot=loading-button-done][data-shown]");
/** What moves in the icon. */
const moving = (): Animation[] =>
    (mark("icon")?.getAnimations({ subtree: true }) ?? []).filter(
        (one) => !(one instanceof CSSTransition),
    );
/** What a screen reader hears. */
const said = (host: Element): string | null | undefined =>
    host.querySelector(":scope > [role=status]")?.textContent;

test("without a variant it shows a loader while its work runs, and then a tick", async () => {
    let done = (): void => undefined;
    const { host } = mount(
        <ButtonModule
            onClick={() =>
                new Promise<void>((resolve) => {
                    done = resolve;
                })
            }
        >
            Save
        </ButtonModule>,
    );
    await userEvent.click(page.getByRole("button", { name: "Save" }));
    await expect.poll(() => mark("loader")).not.toBeNull();

    done();
    await expect.poll(() => mark("done")).not.toBeNull();
    expect(said(host)).toBe("Done");
});

test("progress is a bar while its work runs", async () => {
    mount(
        <ButtonModule
            variant="progress"
            onClick={(_event, report) => {
                report(40);

                return new Promise<void>(() => undefined);
            }}
        >
            Upload
        </ButtonModule>,
    );
    await userEvent.click(page.getByRole("button", { name: "Upload" }));

    await expect
        .element(page.getByRole("progressbar"))
        .toHaveAttribute("aria-valuenow", "40");
});

test("copy copies its text, then runs onClick, and says so", async () => {
    const write = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue(undefined);
    const onClick = vi.fn();
    const { host } = mount(
        <ButtonModule variant="copy" text="Green tea" onClick={onClick} />,
    );
    await userEvent.click(page.getByRole("button", { name: "Copy" }));

    expect(write).toHaveBeenCalledExactlyOnceWith("Green tea");
    await expect.poll(() => tick()).not.toBeNull();
    expect(onClick).toHaveBeenCalledOnce();
    expect(said(host)).toBe("Copied");
});

test("copy has no tick when the browser does not let it, and the page reports it", async () => {
    const refusal = new Error("Not allowed");
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(refusal);
    const reported = vi.fn((event: Event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
    });
    const types = ["error", "unhandledrejection"];
    for (const type of types) addEventListener(type, reported, true);
    onTestFinished(() => {
        for (const type of types) removeEventListener(type, reported, true);
    });
    const onClick = vi.fn();
    const { host } = mount(
        <ButtonModule variant="copy" text="Green tea" onClick={onClick} />,
    );
    await userEvent.click(page.getByRole("button", { name: "Copy" }));

    await expect.poll(() => reported.mock.calls.length).toBe(1);
    expect(onClick).not.toHaveBeenCalled();
    expect(tick()).toBeNull();
    expect(said(host)).toBe("");
});

test("copy without a text copies nothing and has no tick, and still runs onClick", async () => {
    const write = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue(undefined);
    const onClick = vi.fn();
    // A Page document may leave the text out.
    const given = {
        variant: "copy",
        onClick,
        done: true,
    } as unknown as Extract<ButtonModulePropsType, { variant: "copy" }>;
    const { host } = mount(<ButtonModule {...given} />);
    await userEvent.click(page.getByRole("button", { name: "Copy" }));
    await expect.poll(() => onClick.mock.calls.length).toBe(1);

    expect(write).not.toHaveBeenCalled();
    expect(tick()).toBeNull();
    expect(said(host)).toBe("");
});

test.each(["download", "copy", "cancel"] as const)(
    "a Prop of %s that is undefined changes nothing",
    async (variant) => {
        vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
        const given = {
            variant,
            text: "Green tea",
        } as unknown as ButtonModulePropsType;
        const none = {
            icon: undefined,
            label: undefined,
            doneLabel: undefined,
            done: undefined,
            loading: undefined,
        } as object;
        const { host, redraw } = mount(<ButtonModule {...given} />);
        const drawn = host.innerHTML;

        redraw(<ButtonModule {...given} {...none} />);
        expect(host.innerHTML).toBe(drawn);
        await userEvent.click(host.querySelector("button") as Element);
        expect(host.querySelector("button")).not.toBeNull();
    },
);

test.each([
    ["download", "Download", "Downloaded"],
    ["upload", "Upload", "Uploaded"],
    ["refresh", "Refresh", "Refreshed"],
    ["send", "Send", "Sent"],
    ["save", "Save", "Saved"],
    ["edit", "Edit", "Edited"],
    ["add", "Add", "Added"],
    ["search", "Search", "Search is done"],
    ["share", "Share", "Shared"],
    ["print", "Print", "Printed"],
    ["notify", "Notify me", "You will be notified"],
    ["cart", "Add to cart", "Added to the cart"],
    ["pay", "Pay", "Paid"],
    ["next", "Continue", "Done"],
    ["logout", "Log out", "Logged out"],
    ["delete", "Delete", "Deleted"],
] as const)(
    "the icon of %s moves while its work runs, and then a tick shows",
    async (variant, name, word) => {
        let done = (): void => undefined;
        const { host } = mount(
            <ButtonModule
                variant={variant}
                onClick={() =>
                    new Promise<void>((resolve) => {
                        done = resolve;
                    })
                }
            />,
        );
        expect(moving()).toEqual([]);
        await userEvent.click(page.getByRole("button", { name }));
        await expect.poll(() => moving().length).toBeGreaterThan(0);
        expect(mark("loader")).toBeNull();

        done();
        await expect.poll(tick).not.toBeNull();
        expect(said(host)).toBe(word);
        // It comes to rest at the end of its round.
        await expect.poll(moving, { timeout: 2000 }).toEqual([]);
    },
);

test.each(["next", "logout"] as const)(
    "the arrow of %s points to the end of the line, also from right to left",
    async (variant) => {
        const { host } = mount(
            <>
                <ButtonModule variant={variant} />
                <div dir="rtl">
                    <ButtonModule variant={variant} />
                </div>
            </>,
        );
        await stylePage();
        /** Whether the tip of the arrow is right of the middle of its icon. */
        const icons = host.querySelectorAll("svg:has([data-part=arrow])");
        const pointsRight = [...icons].map((icon) => {
            const box = icon.getBoundingClientRect();
            const tip = icon
                .querySelector("[data-part=arrow] polyline")!
                .getBoundingClientRect();

            return tip.left + tip.width / 2 > box.left + box.width / 2;
        });

        expect(pointsRight).toEqual([true, false]);
    },
);

test("an icon of the app has a loader in its place", () => {
    mount(<ButtonModule variant="download" icon={<i />} loading />);

    expect(mark("loader")?.childElementCount).toBe(1);
    expect(moving()).toEqual([]);
});

test("the buttonVariant is the look, and cancel and delete bring their own", () => {
    const { host, redraw } = mount(<ButtonModule variant="delete" />);
    const look = (): string => host.querySelector("button")!.className;
    expect(look()).toContain("bg-danger");

    redraw(<ButtonModule variant="delete" buttonVariant="outline" />);
    expect(look()).not.toContain("bg-danger");
    expect(look()).toContain("border bg-transparent");
});

test("cancel has a cross that turns on a Press but no tick, and null takes the cross away", async () => {
    const onClick = vi.fn();
    const { host, redraw } = mount(
        <ButtonModule variant="cancel" onClick={onClick} />,
    );
    const button = page.getByRole("button", { name: "Cancel" });
    expect(button.element().querySelector("svg")).not.toBeNull();
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(moving().length).toBe(1);
    expect(mark("loader")).toBeNull();
    expect(tick()).toBeNull();

    redraw(
        <ButtonModule variant="cancel" icon={null}>
            Not now
        </ButtonModule>,
    );
    expect(host.querySelector("button")?.innerHTML).toBe("Not now");
});

test("it is an icon alone in a size for one, and keeps its name", () => {
    mount(<ButtonModule variant="cancel" label="Close" size="icon" />);
    const button = page.getByRole("button", { name: "Close" }).element();

    expect(button.textContent).toBe("");
    expect(button.querySelector("svg")).not.toBeNull();
});

/** Draws an icon of a box with its lid, as the `delete` motion moves it. */
function binOf(): HTMLElement {
    const box = document.createElement("span");
    box.innerHTML = "<svg><path data-part=lid></path><path data-part=bin></path></svg>";
    document.body.append(box);
    onTestFinished(() => {
        box.remove();
    });

    return box;
}

test("a motion that has ended is stopped without a fault", () => {
    const box = binOf();
    const stop = playButtonMotion(box, "delete");
    for (const animation of box.getAnimations({ subtree: true })) {
        animation.finish();
    }

    stop();

    expect(box.getAnimations({ subtree: true })).toEqual([]);
});

test("nothing moves when the reader asks for reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: true,
    } as MediaQueryList);
    const box = binOf();

    playButtonMotion(box, "delete", Infinity)();

    expect(box.getAnimations({ subtree: true })).toEqual([]);
});
