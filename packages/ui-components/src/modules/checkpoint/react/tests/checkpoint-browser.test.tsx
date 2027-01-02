import { createRef, useState, type ReactElement } from "react";
import { conformanceOf } from "linen-ui";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { checkpointDefinition } from "../../core/checkpoint-definition.js";
import { Checkpoint } from "../checkpoint.js";

const restore = page.getByRole("button", { name: "Restore", exact: true });

test("its button goes back to it, and the current point has none", async () => {
    const onRestore = vi.fn();
    const { host, redraw } = mount(
        <Checkpoint description="10:24" onRestore={onRestore} />,
    );

    await expect.element(page.getByText("Checkpoint")).toBeVisible();
    await expect.element(page.getByText("10:24")).toBeVisible();
    expect(conformanceOf(checkpointDefinition).run({ root: host })).toEqual([]);
    await userEvent.click(restore);
    expect(onRestore).toHaveBeenCalledTimes(1);

    redraw(<Checkpoint label="Here" current onRestore={onRestore} />);
    expect(document.querySelector("button")).toBeNull();
    expect(
        document
            .querySelector("[data-slot=checkpoint]")
            ?.getAttribute("aria-current"),
    ).toBe("true");

    redraw(<Checkpoint />);
    expect(document.querySelector("button")).toBeNull();
});

test("asking first, only the buttons of the dialog close it", async () => {
    const onRestore = vi.fn();
    mount(<Checkpoint confirm onRestore={onRestore} />);
    const dialog = page.getByRole("alertdialog", { name: "Restore?" });

    await userEvent.click(restore);
    await expect.element(dialog).toBeVisible();
    await expect
        .element(dialog)
        .toHaveAccessibleDescription("Later messages are removed.");
    await userEvent.keyboard("{Escape}");
    await expect.element(dialog).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Cancel" }));
    await expect.element(dialog).not.toBeInTheDocument();
    expect(onRestore).not.toHaveBeenCalled();

    await userEvent.click(restore);
    await userEvent.click(dialog.getByRole("button", { name: "Restore" }));
    expect(onRestore).toHaveBeenCalledTimes(1);
});

test("a description React draws nothing for has no box", () => {
    const { host } = mount(<Checkpoint label="Here" description={false} />);

    expect(host.querySelectorAll("span:empty")).toHaveLength(0);
});

test("without an icon the label stands between the lines alone", () => {
    const { host, redraw } = mount(<Checkpoint icon={null} />);
    const icon = () =>
        host.querySelector("[data-slot=conversation-marker-icon]");
    expect(icon()).toBeNull();

    redraw(<Checkpoint />);
    expect(icon()?.querySelector("svg")).not.toBeNull();
});

test.each([false, true])(
    "focus goes to the line as its button goes away, with confirm %s",
    async (confirm) => {
        const ref = createRef<HTMLDivElement>();
        /** A point that is the current one once it is gone back to. */
        function Point(): ReactElement {
            const [current, setCurrent] = useState(false);

            return (
                <Checkpoint
                    ref={ref}
                    confirm={confirm}
                    current={current}
                    onRestore={() => setCurrent(true)}
                />
            );
        }
        const { host } = mount(<Point />);

        await userEvent.click(restore);
        if (confirm) {
            await userEvent.click(
                page
                    .getByRole("alertdialog")
                    .getByRole("button", { name: "Restore" }),
            );
        }
        await expect.poll(() => host.querySelector("button")).toBeNull();
        expect(ref.current?.dataset["slot"]).toBe("checkpoint");
        expect(document.activeElement).toBe(ref.current);
    },
);
