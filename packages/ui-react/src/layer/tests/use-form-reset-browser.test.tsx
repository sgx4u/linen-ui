import type { ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "@linen-ui/components/tests/mount";
import { useFormReset } from "../use-form-reset.js";

/** A control that hears the reset of its form by its field or by its box. */
function Held(props: {
    readonly onReset: () => void;
    readonly inBox?: boolean;
}): ReactElement {
    const resets = useFormReset(props.onReset);

    return props.inBox ? (
        <div ref={resets}>
            <input />
        </div>
    ) : (
        <input ref={resets} />
    );
}

/** Waits until what a reset starts has run. */
function later(): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, 5);
    });
}

test("the last function runs when the form is reset, until the control goes", async () => {
    const first = vi.fn();
    const last = vi.fn();
    const { host, redraw } = mount(
        <form>
            <Held onReset={first} />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    redraw(
        <form>
            <Held onReset={last} />
        </form>,
    );
    form.reset();
    await vi.waitFor(() => {
        expect(last).toHaveBeenCalledTimes(1);
    });
    expect(first).not.toHaveBeenCalled();

    redraw(<form />);
    form.reset();
    await later();
    expect(last).toHaveBeenCalledTimes(1);
});

test("a box is heard by the field in it, and no form is fine", async () => {
    const onReset = vi.fn();
    const { host } = mount(
        <form>
            <Held onReset={onReset} inBox />
        </form>,
    );
    host.querySelector("form")?.reset();
    await later();
    expect(onReset).toHaveBeenCalledTimes(1);
    mount(<Held onReset={onReset} />);
});

test("a reset the app prevents is none", async () => {
    const onReset = vi.fn();
    const { host } = mount(
        <form
            onReset={(event) => {
                event.preventDefault();
            }}
        >
            <Held onReset={onReset} />
        </form>,
    );
    host.querySelector("form")?.reset();
    await later();
    expect(onReset).not.toHaveBeenCalled();
});

test("a field that names a form elsewhere is heard, also behind a button", async () => {
    const onReset = vi.fn();
    /** A box with a button before the field. */
    function Box(): ReactElement {
        const resets = useFormReset(onReset);

        return (
            <div ref={resets}>
                <button type="button" />
                <input form="far" />
            </div>
        );
    }
    const { host } = mount(
        <>
            <form id="far" />
            <Box />
        </>,
    );
    host.querySelector("form")?.reset();
    await later();
    expect(onReset).toHaveBeenCalledTimes(1);
});
