import { act } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import {
    SignaturePad,
    SignaturePadArea,
    SignaturePadClear,
    SignaturePadUndo,
    type SignaturePadPropsType,
} from "../signature-pad.js";

function Pad(props: Partial<SignaturePadPropsType>): React.ReactElement {
    return (
        <SignaturePad
            label="Signature"
            name="sign"
            style={{ width: 600 }}
            {...props}
        >
            <SignaturePadArea />
            <SignaturePadUndo />
            <SignaturePadClear />
        </SignaturePad>
    );
}

const surface = (): HTMLElement =>
    document.querySelector("[data-slot=signature-pad-area]") as HTMLElement;

/** Draws one stroke through places of the box, with one pointer. */
function draw(
    places: readonly (readonly [number, number])[],
    pointerId = 1,
    end = "pointerup",
): void {
    const node = surface();
    node.setPointerCapture = () => {};
    const send = (type: string, [x, y]: readonly [number, number]): void => {
        // Without Tailwind the placeholder moves the drawing when it goes.
        const box = (
            node.querySelector("svg") as SVGSVGElement
        ).getBoundingClientRect();
        act(() => {
            node.dispatchEvent(
                new PointerEvent(type, {
                    bubbles: true,
                    cancelable: true,
                    isPrimary: true,
                    pointerId,
                    button: 0,
                    clientX: box.left + (x / 600) * box.width,
                    clientY: box.top + (y / 200) * box.height,
                }),
            );
        });
    };
    send("pointerdown", places[0] as readonly [number, number]);
    for (const place of places.slice(1)) send("pointermove", place);
    send(end, places[places.length - 1] as readonly [number, number]);
}

test("strokes become path data the form gets, and undo and clear take them back", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <Pad onValueChange={onValueChange} />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    const sent = (): FormDataEntryValue | null =>
        new FormData(form).get("sign");

    expect(sent()).toBe("");
    expect(host.textContent).toContain("Sign here");
    expect(surface().getAttribute("aria-label")).toBe("Signature, Empty");
    draw([
        [10, 10],
        [50, 10],
        [50.2, 10],
        [50, 60],
    ]);
    expect(sent()).toBe("M10 10Q50 10 50 35L50 60");
    draw([[100, 100]], 2, "pointercancel");
    expect(sent()).toBe("M10 10Q50 10 50 35L50 60M100 100l0 0");
    expect(surface().getAttribute("aria-label")).toBe("Signature, Signed");
    await userEvent.click(page.getByRole("button", { name: "Undo" }));
    expect(sent()).toBe("M10 10Q50 10 50 35L50 60");
    await userEvent.click(page.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(sent()).toBe("");
    draw([[10, 10]]);
    act(() => form.reset());
    await vi.waitFor(() => {
        expect(sent()).toBe("");
    });
});

test("a second finger, a read only and a disabled pad draw nothing, and a controlled one waits", () => {
    const onValueChange = vi.fn();
    const { redraw } = mount(<Pad readOnly defaultValue="M0 0l0 0" />);
    draw([[10, 10]]);
    expect(surface().querySelector("path")?.getAttribute("d")).toBe("M0 0l0 0");

    redraw(<Pad disabled value={null} onValueChange={onValueChange} />);
    draw([[10, 10]]);
    expect(onValueChange).not.toHaveBeenCalled();

    redraw(<Pad value={null} onValueChange={onValueChange} penColor="red" />);
    draw([[10, 10]]);
    expect(onValueChange).toHaveBeenCalledWith("M10 10l0 0");
    expect(surface().querySelector("path")?.getAttribute("d")).toBe("");
});

test("a required pad that is empty stops the form and takes focus", () => {
    const { host } = mount(
        <form>
            <Pad required />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;

    let valid = true;
    act(() => {
        valid = form.reportValidity();
    });
    expect(valid).toBe(false);
    expect(document.activeElement).toBe(surface());
    draw([[10, 10]]);
    expect(form.checkValidity()).toBe(true);
});

test("the label of a required pad has a star that a screen reader skips", () => {
    const { host, redraw } = mount(<Pad required />);
    const star = () => host.querySelector("[data-slot=field-required]");

    expect(star()?.textContent).toBe(" *");
    expect(star()?.closest("[data-slot=signature-pad-label]")).not.toBeNull();
    expect(star()?.getAttribute("aria-hidden")).toBe("true");
    redraw(<Pad required labelHidden />);
    expect(star()).toBeNull();
    redraw(<Pad />);
    expect(star()).toBeNull();
});

test("a read only pad does not stop the form, as nobody can fill it", () => {
    const { host } = mount(
        <form>
            <Pad required readOnly />
        </form>,
    );

    expect(host.querySelector("form")?.checkValidity()).toBe(true);
});

test("the server render hydrates without errors", async () => {
    const tree = <Pad defaultValue="M0 0l0 0" />;
    const host = document.createElement("div");
    host.innerHTML = renderToString(tree);
    document.body.append(host);
    const errors = vi.fn();
    const root = await act(async () =>
        hydrateRoot(host, tree, { onRecoverableError: errors }),
    );

    expect(errors).not.toHaveBeenCalled();
    act(() => root.unmount());
    host.remove();
});

test("only the pointer that draws moves the line, with every move the browser held back", () => {
    const onValueChange = vi.fn();
    const ref = vi.fn();
    mount(
        <SignaturePad
            label="Signature"
            labelHidden
            onValueChange={onValueChange}
        >
            <SignaturePadArea ref={ref} />
        </SignaturePad>,
    );
    const node = surface();
    node.setPointerCapture = () => {};
    const send = (type: string, pointerId: number, clientX: number): void => {
        const event = new PointerEvent(type, {
            bubbles: true,
            isPrimary: true,
            pointerId,
            button: 0,
            clientX,
            clientY: 5,
        });
        if (type === "pointermove") {
            event.getCoalescedEvents = () => [
                new PointerEvent(type, { clientX: clientX - 10, clientY: 5 }),
                event,
            ];
        }
        act(() => {
            node.dispatchEvent(event);
        });
    };

    send("pointerdown", 1, 10);
    send("pointerdown", 2, 90);
    send("pointermove", 2, 90);
    send("pointerup", 2, 90);
    send("pointermove", 1, 60);
    send("pointerup", 1, 60);

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.lastCall?.[0]).toMatch(/^M[^M]+Q[^M]+L[^M]+$/);
    expect(ref).toHaveBeenCalledWith(node);
});

test("a Part needs its root, and the hidden field takes no typing", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderToString(<SignaturePadArea />)).toThrow("SignaturePadArea must be inside a SignaturePad.");
    vi.restoreAllMocks();
    const { host } = mount(<Pad />);
    const field = host.querySelector("input") as HTMLInputElement;
    act(() => {
        Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            "value",
        )?.set?.call(field, "x");
        field.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(field.value).toBe("");
});

test("the keys draw: Space moves the pen down and up, and Escape drops the line", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(<Pad required onValueChange={onValueChange} />);
    const area = surface();
    const press = (keys: string) => act(() => userEvent.keyboard(keys));
    const pen = () => area.querySelector("[data-slot=signature-pad-pen]");

    expect(area.role).toBe("application");
    expect(area.getAttribute("aria-label")).toBe("Signature, Empty, Required");
    const hint = area.getAttribute("aria-describedby") as string;
    expect(document.getElementById(hint)?.textContent).toContain("Space");

    await act(() => userEvent.tab());
    expect(document.activeElement).toBe(area);
    expect(pen()?.getAttribute("data-state")).toBe("up");

    await press("{ArrowRight}");
    expect(onValueChange).not.toHaveBeenCalled();
    await press(" ");
    expect(pen()?.getAttribute("data-state")).toBe("down");
    expect(area.textContent).toContain("Pen down");
    await press("{ArrowRight}{Shift>}{ArrowUp}{/Shift}");
    await press("{Enter}");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("M70 150Q80 150 80 149L80 148");
    expect(area.textContent).toContain("Pen up");

    await press(" {ArrowDown}{Escape}");
    expect(pen()?.getAttribute("data-state")).toBe("up");
    expect(onValueChange).toHaveBeenCalledOnce();

    // Leaving keeps the line, and so does a pointer that starts another.
    await press(" ");
    await act(() => userEvent.tab());
    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(pen()).toBeNull();
    act(() => area.focus());
    await press(" ");
    draw([[10, 10]]);
    expect(host.querySelector("input")?.value.match(/M/g)).toHaveLength(4);
});

test("the keys draw nothing on a pad that is read only", () => {
    mount(<Pad readOnly />);

    expect(surface().role).toBe("img");
    expect(surface().tabIndex).toBe(-1);
    expect(surface().hasAttribute("aria-describedby")).toBe(false);
});

test("in a disabled fieldset neither the pointer nor the keys draw, and a line that is not done is dropped", async () => {
    const onValueChange = vi.fn();
    const drawn = (disabled: boolean) => (
        <fieldset disabled={disabled}>
            <Pad onValueChange={onValueChange} />
        </fieldset>
    );
    const { redraw } = mount(drawn(true));
    draw([
        [10, 10],
        [50, 10],
    ]);
    act(() => {
        surface().focus();
    });
    await userEvent.keyboard(" {ArrowRight} ");
    expect(onValueChange).not.toHaveBeenCalled();

    redraw(drawn(false));
    await userEvent.keyboard(" {ArrowRight}");
    expect(surface().dataset["drawing"]).toBe("true");
    redraw(drawn(true));
    act(() => {
        surface().blur();
    });
    expect(surface().dataset["drawing"]).toBeUndefined();
    expect(onValueChange).not.toHaveBeenCalled();
});

test("a page without HTTPS, which cannot ask for held back moves, still draws", () => {
    const { getCoalescedEvents } = PointerEvent.prototype;
    Object.assign(PointerEvent.prototype, { getCoalescedEvents: undefined });
    const { host } = mount(<Pad />);

    draw([
        [10, 10],
        [60, 40],
        [90, 60],
    ]);

    Object.assign(PointerEvent.prototype, { getCoalescedEvents });

    expect(host.querySelector("input")?.value).toContain("90");
});

test("a key with Ctrl, a held key and a press that is taken do not move the pen", async () => {
    const onKeyDown = vi.fn((event: React.KeyboardEvent) => {
        if (event.key === "Enter") event.preventDefault();
    });
    mount(
        <SignaturePad label="Signature">
            <SignaturePadArea onKeyDown={onKeyDown} />
        </SignaturePad>,
    );
    const area = surface();
    const pen = () => area.querySelector("[data-slot=signature-pad-pen]");

    await act(() => userEvent.tab());
    await act(() => userEvent.keyboard("{Control>} {/Control}{Enter}"));
    expect(pen()?.getAttribute("data-state")).toBe("up");
    act(() => {
        area.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: " ",
                repeat: true,
                bubbles: true,
                cancelable: true,
            }),
        );
    });
    expect(pen()?.getAttribute("data-state")).toBe("up");
    expect(onKeyDown).toHaveBeenCalled();
});

test("Space while a pointer draws puts no pen down, and says nothing of one", async () => {
    mount(<Pad />);
    const area = surface();
    area.setPointerCapture = () => {};
    await act(() => userEvent.tab());
    act(() => {
        area.dispatchEvent(
            new PointerEvent("pointerdown", {
                bubbles: true,
                cancelable: true,
                isPrimary: true,
                pointerId: 1,
                button: 0,
            }),
        );
    });
    await act(() => userEvent.keyboard(" "));

    expect(area.hasAttribute("data-drawing")).toBe(true);
    expect(area.textContent).not.toContain("Pen down");
});

test("a button of the pad stays off with the pad, and shows its label", async () => {
    const onValueChange = vi.fn();
    mount(
        <SignaturePad
            label="Sign"
            readOnly
            defaultValue="M1 1L20 20"
            onValueChange={onValueChange}
        >
            <SignaturePadClear disabled={false} label="Erase" />
            <SignaturePadUndo disabled={false} label="Back" />
        </SignaturePad>,
    );
    for (const name of ["Erase", "Back"]) {
        const button = page.getByRole("button", { name }).element();
        expect(button.matches("[disabled], [aria-disabled=true]")).toBe(true);
        (button as HTMLElement).click();
    }
    expect(onValueChange).not.toHaveBeenCalled();
});

test("an empty text, which a form sends for no signature, is no signature", () => {
    const { redraw } = mount(<Pad key="own" defaultValue="" />);
    const isEmpty = (): void => {
        expect(surface().getAttribute("aria-label")).toBe("Signature, Empty");
        expect(surface().textContent).toContain("Sign here");
        expect(
            page
                .getByRole("button", { name: "Clear" })
                .element()
                .matches("[disabled], [aria-disabled=true]"),
        ).toBe(true);
    };
    isEmpty();

    redraw(<Pad key="parent" value="" />);
    isEmpty();
});

test("the area is the one that is named and wrong, and takes focus at the start", () => {
    const { host, redraw } = mount(
        <Pad key="own" autoFocus aria-labelledby="name" aria-invalid />,
    );
    const root = host.querySelector("[data-slot=signature-pad]") as HTMLElement;
    expect(document.activeElement).toBe(surface());
    for (const name of ["aria-labelledby", "aria-invalid"]) {
        expect(surface().hasAttribute(name)).toBe(true);
        expect(root.hasAttribute(name)).toBe(false);
    }

    redraw(<Pad key="off" autoFocus disabled />);
    expect(document.activeElement).not.toBe(surface());
    // It is the start that counts, as for a native field.
    redraw(<Pad key="off" autoFocus />);
    expect(document.activeElement).not.toBe(surface());
});

test("its buttons keep the focus when a press leaves nothing to do, and are no Tab stop while it is disabled", async () => {
    const { redraw } = mount(<Pad defaultValue="M1 1L20 20" />);
    const clear = page.getByRole("button", { name: "Clear" });
    await userEvent.click(clear);
    await expect.element(clear).toHaveFocus();
    await expect.element(clear).toHaveAttribute("aria-disabled", "true");

    redraw(<Pad key="off" defaultValue="M1 1L20 20" disabled />);
    for (const name of ["Undo", "Clear"]) {
        expect(
            page.getByRole("button", { name }).element().matches(":disabled"),
        ).toBe(true);
    }
});

test("the onClick of a button runs after the change, and cannot stop it", async () => {
    const order: string[] = [];
    mount(
        <SignaturePad
            label="Sign"
            defaultValue="M1 1L20 20M5 5l0 0"
            onValueChange={(value) => order.push(String(value))}
        >
            <SignaturePadUndo
                onClick={(event) => {
                    event.preventDefault();
                    order.push("undo");
                }}
            />
            <SignaturePadClear
                onClick={(event) => {
                    event.preventDefault();
                    order.push("clear");
                }}
            />
        </SignaturePad>,
    );
    await userEvent.click(page.getByRole("button", { name: "Undo" }));
    await userEvent.click(page.getByRole("button", { name: "Clear" }));

    expect(order).toEqual(["M1 1L20 20", "undo", "null", "clear"]);
});

test("a form gets the signature of a read only pad, and nothing of a disabled one", () => {
    const sentBy = (props: Partial<SignaturePadPropsType>) => {
        const { host } = mount(
            <form>
                <Pad defaultValue="M1 1L20 20" {...props} />
            </form>,
        );

        return new FormData(host.querySelector("form") as HTMLFormElement).get("sign");
    };

    expect(sentBy({ readOnly: true })).toBe("M1 1L20 20");
    expect(sentBy({ disabled: true })).toBeNull();
});
