import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { Backdrop } from "../backdrop.js";

test("it takes your ref, attributes and press, and is the same element after it closes", async () => {
    const onClick = vi.fn();
    const ref = createRef<HTMLDivElement>();
    /** The Backdrop, open or closed, in a size a press can land on. */
    const of = (open: boolean) => (
        <Backdrop
            ref={ref}
            id="dim"
            open={open}
            onClick={onClick}
            style={{ height: 100 }}
        />
    );
    const { host, redraw } = mount(of(true));
    const backdrop = host.firstElementChild as HTMLElement;

    expect(ref.current).toBe(backdrop);
    expect(backdrop.id).toBe("dim");
    expect(backdrop.dataset["state"]).toBe("open");
    await userEvent.click(backdrop);
    expect(onClick).toHaveBeenCalledOnce();

    // The element stays, so it can fade out.
    redraw(of(false));
    expect(host.firstElementChild).toBe(backdrop);
    expect(backdrop.dataset["state"]).toBe("closed");
});
