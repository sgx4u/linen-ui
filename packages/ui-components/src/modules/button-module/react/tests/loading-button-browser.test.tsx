import { useState, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { draw, host } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { LoadingButton } from "../loading-button.js";

/** The Button on the page. */
const button = page.getByRole("button", { name: "Save", exact: true });
/** What moves in it, or `null`. */
const loader = (): Element | null =>
    button.element().querySelector("[aria-hidden] [role=status]");

test("a loader shows while onClick is pending, and the name stays", async () => {
    let done = (): void => undefined;
    const onClick = vi.fn(
        () =>
            new Promise<void>((resolve) => {
                done = resolve;
            }),
    );
    mount(<LoadingButton label="Save" onClick={onClick} />);

    expect(loader()).toBeNull();
    await userEvent.click(button);
    await expect.poll(loader).not.toBeNull();
    expect(button.element().getAttribute("aria-busy")).toBe("true");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();

    done();
    await expect.poll(loader).toBeNull();
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(2);
});

test("loading shows the loader and blocks Press until it is over", async () => {
    const onClick = vi.fn();
    const { redraw } = mount(
        <LoadingButton label="Save" loading onClick={onClick} />,
    );

    expect(loader()).not.toBeNull();
    expect(button.element().getAttribute("aria-busy")).toBe("true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();

    redraw(<LoadingButton label="Save" loading={false} onClick={onClick} />);
    expect(loader()).toBeNull();
    expect(button.element().hasAttribute("aria-busy")).toBe(false);
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
});

test("loading={false} shows no loader while onClick is pending", async () => {
    mount(
        <LoadingButton
            label="Save"
            loading={false}
            onClick={() => new Promise<void>(() => undefined)}
        />,
    );
    await userEvent.click(button);

    await expect.element(button).toHaveAttribute("aria-busy", "true");
    expect(loader()).toBeNull();
});

test("the loader is before the words, after them or in their place", () => {
    const { redraw } = mount(<LoadingButton label="Save" loading loader="~" />);
    const words = (): string | null => button.element().textContent;
    expect(words()).toBe("~Save");

    redraw(
        <LoadingButton label="Save" loading loader="~" loaderPosition="end" />,
    );
    expect(words()).toBe("Save~");

    redraw(
        <LoadingButton
            label="Save"
            loading
            loader="~"
            loaderPosition="replace"
        />,
    );
    expect(button.element().querySelector(".opacity-0")?.textContent).toBe("Save");
});

test("a loading one submits no form", async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    const { redraw } = mount(
        <form onSubmit={onSubmit}>
            <LoadingButton label="Save" type="submit" loading />
        </form>,
    );
    await userEvent.click(button);
    expect(onSubmit).not.toHaveBeenCalled();

    redraw(
        <form onSubmit={onSubmit}>
            <LoadingButton label="Save" type="submit" />
        </form>,
    );
    await userEvent.click(button);
    expect(onSubmit).toHaveBeenCalledOnce();
});

test("work that is done at once shows no loader", async () => {
    const onClick = vi.fn();
    mount(<LoadingButton label="Save" onClick={onClick} />);
    await userEvent.click(button);

    expect(onClick).toHaveBeenCalledOnce();
    expect(loader()).toBeNull();
});

/** The tick in it, or `null`. */
const tick = (): Element | null =>
    button.element().querySelector("[data-slot=loading-button-done] svg");

test("a tick shows for a moment when the work is done, and it takes a Press then", async () => {
    const onClick = vi.fn(() => Promise.resolve());
    mount(<LoadingButton label="Save" onClick={onClick} />);

    expect(tick()).toBeNull();
    await userEvent.click(button);
    await expect.poll(tick).not.toBeNull();
    expect(loader()).toBeNull();
    expect(button.element().hasAttribute("aria-busy")).toBe(false);
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(2);

    await expect.poll(tick, { timeout: 3000 }).toBeNull();
    expect(button.element().textContent).toBe("Save");
});

test("work that fails has no tick, and done={false} never has one", async () => {
    // The Button throws the error again for the page, which is the test here.
    const onError = vi.fn((event: Event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
    });
    window.addEventListener("error", onError, { capture: true });
    window.addEventListener("unhandledrejection", onError, { capture: true });
    const { redraw } = mount(
        <LoadingButton
            label="Save"
            onClick={() => Promise.reject(new Error("No tea"))}
        />,
    );
    await userEvent.click(button);
    await expect.poll(() => onError.mock.calls.length).toBeGreaterThan(0);
    await expect.poll(loader).toBeNull();
    expect(tick()).toBeNull();
    window.removeEventListener("error", onError, { capture: true });
    window.removeEventListener("unhandledrejection", onError, {
        capture: true,
    });

    const onClick = vi.fn(() => Promise.resolve());
    redraw(<LoadingButton label="Save" done={false} onClick={onClick} />);
    await userEvent.click(button);
    await expect.poll(loader).toBeNull();
    expect(onClick).toHaveBeenCalledOnce();
    expect(tick()).toBeNull();
});

test("the app shows the tick with done, in the place of the loader", () => {
    const { redraw } = mount(<LoadingButton label="Save" loading done />);
    expect(loader()).not.toBeNull();
    expect(tick()).toBeNull();

    redraw(<LoadingButton label="Save" loading={false} />);
    expect(tick()).toBeNull();

    redraw(<LoadingButton label="Save" loading={false} done />);
    expect(tick()).not.toBeNull();

    redraw(
        <LoadingButton label="Save" done doneIcon="!" loaderPosition="end" />,
    );
    expect(button.element().textContent).toBe("Save!");
});

test("the loader and the tick take the place of an icon, and the width stays", () => {
    const icon = <i style={{ width: 20, height: 20 }} />;
    const widths = [{}, { loading: true }, { done: true }].map((state) => {
        draw(
            renderToStaticMarkup(
                <LoadingButton label="Save" icon={icon} {...state} />,
            ),
        );

        return host.querySelector("button")!.offsetWidth;
    });
    expect(widths[0]).toBeGreaterThan(40);
    expect(new Set(widths).size).toBe(1);

    mount(<LoadingButton label="Save" icon={icon} size="icon" />);
    expect(button.elements().at(-1)!.textContent).toBe("");
});

test("a screen reader hears that the work is done", () => {
    const { host, redraw } = mount(<LoadingButton label="Save" />);
    const said = (): string | null | undefined =>
        host.querySelector(":scope > [role=status]")?.textContent;
    expect(said()).toBe("");

    redraw(<LoadingButton label="Save" done doneLabel="Saved" />);
    expect(said()).toBe("Saved");
});

test("it stays busy while loading is true after its own promise is over", async () => {
    let done = (): void => undefined;
    /** A Button whose app loads again once the work is saved. */
    function Saving(): ReactElement {
        const [loading, setLoading] = useState(false);

        return (
            <LoadingButton
                label="Save"
                loading={loading}
                onClick={() => {
                    setLoading(true);

                    return new Promise<void>((resolve) => {
                        done = resolve;
                    });
                }}
            />
        );
    }
    mount(<Saving />);
    await userEvent.click(button);
    await expect.poll(loader).not.toBeNull();

    done();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(loader()).not.toBeNull();
    expect(button.element().getAttribute("aria-busy")).toBe("true");
});

test("an icon left out by a condition draws no box, and has a loader", () => {
    mount(<LoadingButton label="Save" icon={false} motion="save" loading />);

    expect(
        document.querySelector("[data-slot=loading-button-icon]"),
    ).toBeNull();
    expect(loader()).not.toBeNull();
});

test("a motion without an icon has a loader, and moves nothing", () => {
    mount(<LoadingButton label="Save" motion="save" loading />);

    expect(loader()).not.toBeNull();
});
