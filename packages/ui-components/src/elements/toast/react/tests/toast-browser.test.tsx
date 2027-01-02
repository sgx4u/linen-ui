import { act } from "react";
import { renderToString } from "react-dom/server";
import { expect, onTestFinished, test, vi } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";
import { createToastQueue } from "../../core/toast-queue.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { swipe, touch } from "../../../../tests/swipe.js";
import { Toaster, toastPromise, toasts } from "../toaster.js";
import {
    ToastAction,
    ToastClose,
    ToastContent,
    ToastDescription,
    ToastIcon,
    Toast,
    ToastTitle,
} from "../toast.js";

/** Waits for so many milliseconds. */
async function wait(time: number): Promise<void> {
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, time)));
}

test("the Toaster shows the messages of the app, and Close and an action take one away", async () => {
    const onClick = vi.fn();
    mount(<Toaster />);
    const place = page.getByRole("region", { name: "Notifications" }).element();
    expect(place.matches(":popover-open")).toBe(true);

    act(() => {
        toasts.add({ title: "First", duration: Infinity });
        toasts.add({
            title: "Second",
            duration: Infinity,
            action: { label: "Undo", onClick },
        });
    });
    await userEvent.click(page.getByRole("button", { name: "Undo" }));

    expect(onClick).toHaveBeenCalledOnce();
    await expect.poll(() => toasts.list().length).toBe(1);
    // A message stays until its fade has run.
    const card = page.getByText("First").element().closest("section > div");
    const fade = (card as HTMLElement).animate(
        [{ opacity: 1 }, { opacity: 0 }],
        60_000,
    );
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    await wait(50);
    expect(toasts.list().map((toast) => toast.leaving)).toEqual([true]);

    fade.finish();
    await expect.poll(() => toasts.list().length).toBe(0);
    expect(place.textContent).toBe("");
});

test("the time of the messages stops while the pointer or focus is on them", async () => {
    const queue = createToastQueue();
    mount(
        <>
            <Toaster queue={queue} position="top-start" label="Messages" />
            <button type="button">Elsewhere</button>
        </>,
    );
    const elsewhere = page.getByRole("button", { name: "Elsewhere" });
    await userEvent.hover(elsewhere);
    act(() => {
        // Long enough for the pointer to get there on a busy computer.
        queue.add({ title: "Kept", duration: 2500 });
    });
    const message = page.getByText("Kept");
    const close = page
        .getByRole("button", { name: "Close" })
        .element() as HTMLElement;

    await userEvent.hover(message);
    act(() => {
        close.focus();
    });
    // The pointer leaves while focus stays on a message.
    await userEvent.hover(elsewhere);
    await wait(2700);
    expect(queue.list()).toHaveLength(1);

    await userEvent.hover(message);
    // Focus leaves while the pointer stays on a message.
    act(() => {
        close.blur();
    });
    await wait(2700);
    expect(queue.list()).toHaveLength(1);

    await userEvent.hover(elsewhere);
    await expect.poll(() => queue.list().length, { timeout: 5000 }).toBe(0);
});

test("focus on a message that is closed goes to the next one, and then back", async () => {
    const queue = createToastQueue();
    mount(
        <>
            <button type="button">Elsewhere</button>
            <Toaster queue={queue} />
        </>,
    );
    const elsewhere = page
        .getByRole("button", { name: "Elsewhere" })
        .element() as HTMLElement;
    act(() => {
        elsewhere.focus();
        queue.add({ title: "Closed", duration: Infinity });
        queue.add({ title: "Timed", duration: 200 });
    });

    const [first] = page.getByRole("button", { name: "Close" }).elements();
    act(() => {
        (first as HTMLElement).focus();
    });
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => queue.list().length).toBe(1);
    expect(document.activeElement).toBe(
        page.getByRole("button", { name: "Close" }).element(),
    );

    // The time goes on once the focus is gone.
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => queue.list().length).toBe(0);
    expect(document.activeElement).toBe(elsewhere);
});

test("focus goes back to where it came from, and the page stays where it was scrolled to", async () => {
    const queue = createToastQueue();
    mount(
        <>
            <button type="button">Save</button>
            <div style={{ height: 3000 }} />
            <Toaster queue={queue} />
        </>,
    );
    await userEvent.click(page.getByRole("button", { name: "Save" }));
    act(() => {
        queue.add({ title: "Saved", duration: Infinity });
    });
    await stylePage();
    window.scrollTo(0, 2000);

    await userEvent.click(page.getByRole("button", { name: "Close" }));

    await expect.poll(() => queue.list().length).toBe(0);
    await expect
        .element(page.getByRole("button", { name: "Save" }))
        .toHaveFocus();
    expect(window.scrollY).toBe(2000);
});

test("a message is above a modal dialog that is open", async () => {
    const queue = createToastQueue();
    const { host } = mount(
        <>
            <Toaster queue={queue} />
            <dialog />
        </>,
    );
    const dialog = host.querySelector("dialog") as HTMLDialogElement;
    const place = page.getByRole("region", { name: "Notifications" });
    act(() => {
        dialog.showModal();
        queue.add({ title: "On top", duration: Infinity });
    });

    // Around the dialog, it could not be read or pressed.
    await expect.poll(() => dialog.contains(place.element())).toBe(true);
    expect(place.element().matches(":popover-open")).toBe(true);
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    await expect.poll(() => queue.list().length).toBe(0);

    act(() => {
        dialog.close();
    });
    await expect.poll(() => dialog.contains(place.element())).toBe(false);
});

test("toastPromise says that it is pending and then what came of it", async () => {
    const queue = createToastQueue();
    const titles = { pending: "Saving", success: "Saved", danger: "Not saved" };
    let succeed: (value: number) => void = () => undefined;
    let fail: (reason: Error) => void = () => undefined;
    const done = new Promise<number>((resolve) => {
        succeed = resolve;
    });
    const failed = new Promise<number>((_, reject) => {
        fail = reject;
    });
    mount(<Toaster queue={queue} />);

    let first = Promise.resolve(0);
    let second = Promise.resolve(0);
    act(() => {
        first = toastPromise(done, titles, queue);
        second = toastPromise(failed, titles, queue);
    });
    expect(queue.list().map((toast) => toast.title)).toEqual([
        "Saving",
        "Saving",
    ]);

    const refused = expect(second).rejects.toThrow("no");
    await act(async () => {
        succeed(7);
        fail(new Error("no"));
        await refused;
    });

    await expect(first).resolves.toBe(7);
    expect(queue.list().map((toast) => [toast.title, toast.status])).toEqual([
        ["Saved", "success"],
        ["Not saved", "danger"],
    ]);
});

test("toastPromise uses the queue of the app when it is given none", async () => {
    mount(<Toaster />);
    await act(() =>
        toastPromise(Promise.resolve(1), {
            pending: "Sending",
            success: "Sent",
            danger: "Not sent",
        }),
    );

    await expect.element(page.getByText("Sent")).toBeInTheDocument();
    act(() => {
        for (const { id } of toasts.list()) toasts.remove(id);
    });
});

test("the Parts compose a message, and Close and an action take it away", async () => {
    const onClose = vi.fn();
    const onClick = vi.fn();
    mount(
        <Toast status="success" onClose={onClose} className="mine" id="t">
            <ToastIcon className="big" />
            <ToastContent>
                <ToastTitle className="loud">Saved</ToastTitle>
                <ToastDescription>All of it.</ToastDescription>
                <ToastAction onClick={onClick}>Undo</ToastAction>
            </ToastContent>
            <ToastClose onClick={onClick}>Hide</ToastClose>
        </Toast>,
    );
    const message = page.getByRole("status").element();
    expect(message.id).toBe("t");
    expect(message.className).toContain("mine");
    expect(message.querySelector("svg")?.classList.contains("big")).toBe(true);
    expect(message.querySelector("p")?.className).toBe("font-semibold loud");

    await userEvent.click(page.getByRole("button", { name: "Undo" }));
    await userEvent.click(page.getByRole("button", { name: "Hide" }));
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(onClick).toHaveBeenCalledTimes(2);
});

test("a Part of a Toast needs its root", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => mount(<ToastClose />)).toThrow("ToastClose must be inside a Toast.");
    spy.mockRestore();
});

test.each([
    { position: "bottom-end", way: "left", step: [-900, 0], back: [0, -900] },
    { position: "bottom-end", way: "right", step: [900, 0], back: [0, -900] },
    { position: "bottom-start", way: "down", step: [0, 900], back: [0, -900] },
    { position: "bottom-center", way: "down", step: [0, 900], back: [0, -900] },
    { position: "bottom-end", way: "down", step: [0, 900], back: [0, -900] },
    { position: "top-start", way: "up", step: [0, -900], back: [0, 900] },
    { position: "top-center", way: "up", step: [0, -900], back: [0, 900] },
    { position: "top-end", way: "up", step: [0, -900], back: [0, 900] },
    { position: "center", way: "left", step: [-900, 0], back: [0, 900] },
    { position: "center", way: "right", step: [900, 0], back: [0, -900] },
] as const)(
    "at $position a finger drags a message away to the $way",
    async ({ position, way, step, back }) => {
        const queue = createToastQueue();
        mount(<Toaster queue={queue} position={position} />);
        act(() => {
            queue.add({ title: "Drag me", duration: Infinity });
        });
        const card = page
            .getByText("Drag me")
            .element()
            .closest("section > div") as HTMLElement;
        // It stays until its fade has run.
        const fade = card.animate([{ opacity: 1 }, { opacity: 0 }], 60_000);

        // The page scrolls in the other direction, and nothing is dragged.
        touch(card, "touchstart", [[0, 0]]);
        expect(touch(card, "touchmove", [back])).toBe(true);
        touch(card, "touchend");
        expect(card.style.translate).toBe("");
        expect(queue.list()[0]?.leaving).not.toBe(true);

        await swipe(card, [step]);
        const at = {
            left: "-110%",
            right: "110%",
            up: "0px calc(-100% - 1rem - var(--offset))",
            down: "0px calc(100% + 1rem + var(--offset))",
        }[way];
        expect(card.style.translate.replace(/^0 /, "0px ")).toBe(at);
        expect(queue.list()[0]?.leaving).toBe(true);
        fade.finish();
        await expect.poll(() => queue.list()).toEqual([]);
    },
);

/** Shows three messages in a pile that has its CSS. */
async function pile(): Promise<{
    readonly queue: ReturnType<typeof createToastQueue>;
    readonly place: HTMLElement;
}> {
    const queue = createToastQueue();
    mount(
        <>
            <button type="button">Elsewhere</button>
            <Toaster queue={queue} />
        </>,
    );
    await userEvent.hover(page.getByRole("button", { name: "Elsewhere" }));
    act(() => {
        queue.add({ title: "Old", duration: Infinity });
        queue.add({
            title: "Tall",
            description: "It has more words under its title.",
            duration: Infinity,
        });
        queue.add({ title: "New", duration: Infinity });
    });
    await stylePage();

    return {
        queue,
        place: page
            .getByRole("region", { name: "Notifications" })
            .element() as HTMLElement,
    };
}

test.each([
    ["bottom-end", 30],
    ["top-end", -30],
] as const)(
    "at %s a message that is dragged out ends past the edge of the window",
    async (position, y) => {
        const queue = createToastQueue();
        mount(<Toaster queue={queue} position={position} />);
        act(() => {
            queue.add({ title: "Below", duration: Infinity });
            queue.add({ title: "Above", duration: Infinity });
        });
        await stylePage();
        // In the open list, one of them is further from the edge.
        await userEvent.hover(page.getByText("Above"));
        const place = page.getByRole("region").element() as HTMLElement;
        await boxes(place);
        const card = page
            .getByText("Below")
            .element()
            .closest("section > div") as HTMLElement;

        await swipe(card, [[0, y]]);
        expect(queue.list()[0]?.leaving).toBe(true);
        for (const fade of card.getAnimations()) {
            fade.pause();
            fade.currentTime = 299;
        }
        const { top, bottom } = card.getBoundingClientRect();
        if (y > 0) expect(top).toBeGreaterThan(window.innerHeight - 2);
        else expect(bottom).toBeLessThan(2);
    },
);

test("up and down scroll a list that is taller than the window, and a side still drags", async () => {
    const queue = createToastQueue();
    mount(<Toaster queue={queue} />);
    act(() => {
        for (let index = 1; index <= 30; index += 1) {
            queue.add({ title: `Message ${index}`, duration: Infinity });
        }
    });
    await stylePage();
    const text = page.getByText("Message 30");
    const card = text.element().closest("section > div") as HTMLElement;
    /** Moves a finger over the message, and says whether it may scroll. */
    const drag = (x: number, y: number): boolean => {
        touch(card, "touchstart", [[0, 0]]);
        const scrolls = touch(card, "touchmove", [[x, y]]);
        touch(card, "touchcancel");

        return scrolls;
    };
    // Closed, it does not scroll.
    expect(drag(0, 90)).toBe(false);

    await userEvent.hover(text);
    await boxes(card.parentElement as HTMLElement);
    expect(drag(0, 90)).toBe(true);
    expect(drag(0, -90)).toBe(true);
    expect(drag(90, 0)).toBe(false);
});

test("a message that is dragged away is gone at once with less motion", async () => {
    const queue = createToastQueue();
    mount(<Toaster queue={queue} />);
    act(() => {
        queue.add({ title: "Drag me", duration: Infinity });
    });
    await stylePage();
    await cdp().send("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    onTestFinished(async () => {
        await cdp().send("Emulation.setEmulatedMedia", { features: [] });
    });
    const card = page
        .getByText("Drag me")
        .element()
        .closest("section > div") as HTMLElement;

    await swipe(card, [[0, 30]]);
    expect(card.getAnimations()).toEqual([]);
    await expect.poll(() => queue.list()).toEqual([]);
});

/** The top and the height of each message, oldest first, once they stand still. */
async function boxes(place: HTMLElement): Promise<readonly number[][]> {
    await wait(50);
    await Promise.allSettled(
        place.getAnimations({ subtree: true }).map(({ finished }) => finished),
    );

    return [...place.children].map((card) => {
        const { top, height } = card.getBoundingClientRect();

        return [Math.round(top), Math.round(height)];
    });
}

test("messages are a pile that opens under the pointer and closes behind it", async () => {
    const { queue, place } = await pile();
    const closed = await boxes(place);
    const [front] = closed[2] as [number, number];
    expect(closed.map(([top]) => (top as number) - front)).toEqual([
        -20, -10, 0,
    ]);
    expect(place.dataset["open"]).toBeUndefined();

    await userEvent.hover(page.getByText("New"));
    const open = await boxes(place);
    for (const [at, [top, height]] of open.slice(0, 2).entries()) {
        const [next] = open[at + 1] as [number, number];
        expect(
            Math.abs(next - (top as number) - (height as number) - 8),
        ).toBeLessThan(2);
    }
    expect(open[1]?.[1]).toBeGreaterThan(open[2]?.[1] as number);

    // The message under the pointer goes, so the pointer leaves without an event.
    act(() => {
        queue.close(queue.list()[0]?.id as number);
    });
    await expect.poll(() => queue.list().length).toBe(2);
    expect(place.dataset["open"]).toBe("true");
    await userEvent.hover(page.getByRole("button", { name: "Elsewhere" }));
    await expect.poll(() => place.dataset["open"]).toBeUndefined();
});

test("the focus of the keys opens the pile, and one a click left does not keep it open", async () => {
    const { place } = await pile();
    await userEvent.click(page.getByRole("button", { name: "Elsewhere" }));
    await userEvent.keyboard("{Tab}");
    expect(place.contains(document.activeElement)).toBe(true);
    await expect.poll(() => place.dataset["open"]).toBe("true");
    act(() => {
        (document.activeElement as HTMLElement).blur();
    });
    await expect.poll(() => place.dataset["open"]).toBeUndefined();

    await userEvent.click(page.getByRole("button", { name: "Close" }).last());
    await expect.poll(() => place.children.length).toBe(2);
    await userEvent.hover(page.getByRole("button", { name: "Elsewhere" }));
    await expect.poll(() => place.dataset["open"]).toBeUndefined();
});

test.each([
    ["PointerEvent", PointerEvent],
    // Not every browser says in the click that a finger made it.
    ["MouseEvent", MouseEvent],
])(
    "a tap whose click is a %s opens the pile until one outside, and a tap on a button does not",
    async (_, Click) => {
        const { place } = await pile();
        /** Taps an element, as a finger does. */
        const tap = (target: Element): void => {
            act(() => {
                const touched = { bubbles: true, pointerType: "touch" };
                target.dispatchEvent(new PointerEvent("pointerdown", touched));
                target.dispatchEvent(new Click("click", touched));
            });
        };
        tap(page.getByText("New").element());
        expect(place.dataset["open"]).toBe("true");
        act(() => {
            document.body.dispatchEvent(
                new PointerEvent("pointermove", { bubbles: true }),
            );
        });
        expect(place.dataset["open"]).toBe("true");

        tap(document.body);
        expect(place.dataset["open"]).toBeUndefined();

        tap(page.getByRole("button", { name: "Close" }).last().element());
        await expect.poll(() => place.children.length).toBe(2);
        expect(place.dataset["open"]).toBeUndefined();
    },
);

test.each(["bottom-end", "top-start"] as const)(
    "a list at %s that is taller than the window scrolls to its oldest message",
    async (position) => {
        const queue = createToastQueue();
        mount(<Toaster queue={queue} position={position} />);
        act(() => {
            for (let index = 1; index <= 30; index += 1) {
                queue.add({ title: `Message ${index}`, duration: Infinity });
            }
        });
        await stylePage();
        const place = page.getByRole("region").element() as HTMLElement;
        await userEvent.hover(page.getByText("Message 30"));
        await boxes(place);
        expect(place.clientHeight).toBe(window.innerHeight);
        const { left, right } = place.getBoundingClientRect();
        const card = place.lastElementChild!.getBoundingClientRect();
        expect([card.left - left, right - card.right]).toEqual([16, 16]);

        /** Whether the whole of a message is in the window. */
        const seen = (card: Element | null): boolean => {
            const { top, bottom } = (card as Element).getBoundingClientRect();

            return top >= 0 && bottom <= window.innerHeight;
        };
        expect(seen(place.lastElementChild)).toBe(true);
        expect(seen(place.firstElementChild)).toBe(false);

        place.scrollTop = position === "top-start" ? 9999 : -9999;
        expect(seen(place.firstElementChild)).toBe(true);
        expect(seen(place.lastElementChild)).toBe(false);
    },
);

test("the Close button of each message takes the name it is given", () => {
    const queue = createToastQueue();
    mount(<Toaster queue={queue} closeLabel="Schließen" />);

    act(() => {
        queue.add({ title: "Gespeichert", duration: Infinity });
    });

    expect(
        page.getByRole("button", { name: "Schließen" }).elements(),
    ).toHaveLength(1);
});

test("a message leaves a dialog that is taken out of the page while open", async () => {
    const queue = createToastQueue();
    const { host } = mount(<Toaster queue={queue} />);
    const dialog = document.createElement("dialog");
    host.append(dialog);
    const place = page.getByRole("region", { name: "Notifications" });
    act(() => {
        dialog.showModal();
        queue.add({ title: "Stays", duration: Infinity });
    });
    await expect.poll(() => dialog.contains(place.element())).toBe(true);

    // No event says that this dialog has closed.
    act(() => {
        dialog.remove();
    });

    await expect.element(page.getByText("Stays")).toBeVisible();
});

test("a finger on the pile does not open it, and a pointer on it keeps it open", async () => {
    const { place } = await pile();
    const message = page.getByText("New").element();
    /** Sends an event of a pointer to an element, or to what is around it. */
    const send = (target: Element, type: string, pointerType: string) => {
        act(() => {
            target.dispatchEvent(
                new PointerEvent(type, { bubbles: true, pointerType }),
            );
        });
    };

    send(message, "pointerover", "touch");
    expect(place.dataset["open"]).toBeUndefined();

    await userEvent.hover(page.getByText("New"));
    await expect.poll(() => place.dataset["open"]).toBe("true");
    send(message, "pointermove", "mouse");
    send(message, "pointerdown", "mouse");
    expect(place.dataset["open"]).toBe("true");
    send(document.body, "pointerdown", "mouse");
    expect(place.dataset["open"]).toBeUndefined();
});

test("a change brings back a message that fades out", async () => {
    const queue = createToastQueue();
    mount(<Toaster queue={queue} />);
    let id = 0;
    act(() => {
        id = queue.add({ title: "Saving", duration: Infinity });
    });
    const card = page
        .getByText("Saving")
        .element()
        .closest("section > div") as HTMLElement;
    const fade = card.animate([{ opacity: 1 }, { opacity: 0 }], 60_000);
    await swipe(card, [[200, 0]]);
    expect(queue.list()[0]?.leaving).toBe(true);
    expect(card.style.translate).not.toBe("");

    act(() => {
        queue.update(id, { title: "Saved" });
    });
    expect(card.style.translate).toBe("");
    fade.finish();
    await wait(400);
    expect(queue.list().map(({ title }) => title)).toEqual(["Saved"]);
    await expect.element(page.getByText("Saved")).toBeVisible();
});

test("ToastClose is as wide as its words, and a square for the cross", async () => {
    const { host } = mount(
        <Toast>
            <ToastClose />
            <ToastClose>Dismiss this message</ToastClose>
            <ToastClose label="Dismiss this message" />
        </Toast>,
    );
    await stylePage();
    const [cross, ...withWords] = host.querySelectorAll("button");

    expect([cross!.offsetWidth, cross!.offsetHeight]).toEqual([32, 32]);
    for (const button of withWords) {
        expect(button.scrollWidth).toBeLessThanOrEqual(button.offsetWidth);
        expect(button.offsetWidth).toBeGreaterThan(100);
    }
});

test("the time goes on when the Toaster is taken away under the pointer", async () => {
    const queue = createToastQueue();
    const { redraw } = mount(<Toaster queue={queue} />);
    act(() => {
        queue.add({ title: "Read it", duration: 2500 });
    });
    await userEvent.hover(page.getByText("Read it"));

    redraw(<p>Another page</p>);

    await expect
        .poll(() => queue.list()[0]?.leaving, { timeout: 5000 })
        .toBe(true);
});

test("a message is in the dialog that opened last, also when it is the first on the page", async () => {
    const queue = createToastQueue();
    const { host } = mount(
        <>
            <dialog />
            <dialog />
            <Toaster queue={queue} />
        </>,
    );
    const [last, first] = host.querySelectorAll("dialog");
    const place = page.getByRole("region", { name: "Notifications" });
    act(() => {
        first!.showModal();
    });
    await expect.poll(() => first!.contains(place.element())).toBe(true);
    act(() => {
        last!.showModal();
        queue.add({ title: "On top", duration: Infinity });
    });

    await expect.poll(() => last!.contains(place.element())).toBe(true);
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    await expect.poll(() => queue.list().length).toBe(0);

    act(() => {
        last!.close();
    });
    await expect.poll(() => first!.contains(place.element())).toBe(true);
});

test("a server draws the place of the messages, also while a dialog is open here", () => {
    const dialog = document.createElement("dialog");
    document.body.append(dialog);
    onTestFinished(() => {
        dialog.remove();
    });
    dialog.showModal();

    const html = renderToString(<Toaster queue={createToastQueue()} />);

    expect(html).toMatch(/^<section [^>]*aria-label="Notifications"/u);
    expect(html).toContain("></section>");
});

test("a ToastClose whose children draw nothing is a cross named Close", () => {
    const { host } = mount(
        <Toast>
            <ToastClose>{false}</ToastClose>
            <ToastClose label="Done">{false}</ToastClose>
        </Toast>,
    );
    const [cross, done] = host.querySelectorAll("button");

    expect(cross).toHaveAccessibleName("Close");
    expect(cross?.querySelector("svg")).not.toBeNull();
    expect(cross).toHaveClass("size-8");
    expect(done).toHaveAccessibleName("Done");
});

test("a name of a ToastClose that is undefined counts as one left out", () => {
    const { host } = mount(
        <Toast>
            <ToastClose aria-label={undefined} />
            <ToastClose aria-label="Hide" />
        </Toast>,
    );
    const [cross, named] = host.querySelectorAll("button");

    expect(cross).toHaveAccessibleName("Close");
    expect(named).toHaveAccessibleName("Hide");
});
