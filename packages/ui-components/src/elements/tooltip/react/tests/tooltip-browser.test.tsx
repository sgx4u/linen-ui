import { act } from "react";
import { TooltipContent, Tooltip, TooltipTrigger } from "../tooltip.js";
import { expect, test, vi } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { tooltipDefinition } from "../../core/tooltip-definition.js";
import { mount } from "../../../../tests/mount.js";
import { DialogContent } from "../../../dialog/react/dialog-parts.js";
import { Dialog } from "../../../dialog/react/dialog.js";
import { Checkbox } from "../../../checkbox/react/checkbox.js";
import { Input } from "../../../input/react/input.js";
import { RadioGroup } from "../../../radio-group/react/radio-group.js";
import { Switch } from "../../../switch/react/switch.js";
import { TooltipModule } from "../../../../modules/tooltip-module/react/tooltip-module.js";

/** The words on the page, or `null` when they are hidden. */
const tipOf = (): HTMLElement | null =>
    document.querySelector("[role=tooltip]");

/** Waits for a time in milliseconds. */
const wait = (ms: number): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve, ms));

test("the pointer shows the words, which describe the control, and leaving hides them", async () => {
    const { host } = mount(
        <>
            <div style={{ height: 100 }} />
            <TooltipModule
                label="Saves a copy too"
                variant="primary"
                size="lg"
                side="bottom"
                contentProps={{ align: "start" }}
                openDelay={50}
            >
                <button type="button">Save</button>
            </TooltipModule>
            <div style={{ height: 300 }} />
            <button type="button">Away</button>
        </>,
    );
    const control = page.getByRole("button", { name: "Save" });

    await userEvent.hover(control);
    await expect.poll(tipOf).not.toBeNull();
    expect(tipOf()?.textContent).toBe("Saves a copy too");
    expect(control.element().getAttribute("aria-describedby")).toBe(
        tipOf()?.id,
    );
    expect(tipOf()?.className).toContain("bg-primary");
    expect(tipOf()?.dataset["side"]).toBe("bottom");
    expect(conformanceOf(tooltipDefinition).run({ root: host })).toEqual([]);

    await userEvent.hover(page.getByRole("button", { name: "Away" }));
    await expect.poll(tipOf).toBeNull();
    expect(control.element().hasAttribute("aria-describedby")).toBe(false);
});

test("keyboard focus shows them at once, and Escape, blur and a press hide them", async () => {
    mount(
        <>
            <TooltipModule label="Help">
                <button type="button" aria-describedby="hint">
                    Save
                </button>
            </TooltipModule>
            <span id="hint">Ctrl+S</span>
            <button type="button">Next</button>
        </>,
    );
    const control = page.getByRole("button", { name: "Save" });
    const described = (): string | null =>
        control.element().getAttribute("aria-describedby");

    await userEvent.tab();
    await expect.poll(tipOf).not.toBeNull();
    expect(tipOf()?.dataset["side"]).toBeDefined();
    expect(described()).toBe(`hint ${tipOf()?.id ?? ""}`);
    await userEvent.keyboard("a");
    expect(tipOf()).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await expect.poll(tipOf).toBeNull();
    expect(described()).toBe("hint");

    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await expect.poll(tipOf).not.toBeNull();
    await userEvent.tab();
    await expect.poll(tipOf).toBeNull();

    await userEvent.tab({ shift: true });
    await expect.poll(tipOf).not.toBeNull();
    await userEvent.click(control);
    await expect.poll(tipOf).toBeNull();
});

test("the words stay when the pointer leaves a control with keyboard focus", async () => {
    mount(
        <>
            <TooltipModule label="Help" openDelay={0}>
                <button type="button">Save</button>
            </TooltipModule>
            <div style={{ height: 300 }} />
            <button type="button">Away</button>
        </>,
    );
    await userEvent.tab();
    await expect.poll(tipOf).not.toBeNull();
    await userEvent.hover(page.getByRole("button", { name: "Save" }));
    await userEvent.hover(page.getByRole("button", { name: "Away" }));
    await wait(400);
    expect(tipOf()).not.toBeNull();
});

test("a press before the wait is over keeps the words hidden", async () => {
    mount(
        <TooltipModule label="Help">
            <button type="button">Save</button>
        </TooltipModule>,
    );

    await userEvent.click(page.getByRole("button", { name: "Save" }));
    await wait(450);

    expect(tipOf()).toBeNull();
});

test("Escape hides the words and leaves the Dialog around them open", async () => {
    const { host } = mount(
        <Dialog defaultOpen>
            <DialogContent aria-label="Settings">
                <TooltipModule label="Saves a copy too">
                    <button type="button">Save</button>
                </TooltipModule>
            </DialogContent>
        </Dialog>,
    );
    const dialog = host.querySelector("dialog");
    await userEvent.hover(page.getByRole("button", { name: "Save" }));
    await expect.element(page.getByRole("tooltip")).toBeVisible();

    await userEvent.keyboard("a{Escape}");
    await expect.element(page.getByRole("tooltip")).not.toBeInTheDocument();
    expect(dialog?.open).toBe(true);

    await userEvent.keyboard("{Escape}");
    await expect.poll(() => dialog?.open).toBe(false);
});

test("Parts composed by hand show the words, and take classes, Props and handlers", async () => {
    const onPointerEnter = vi.fn();
    const onFocus = vi.fn();
    const ref = vi.fn();
    mount(
        <Tooltip
            openDelay={0}
            className="box"
            ref={ref}
            onPointerEnter={onPointerEnter}
            onPointerLeave={() => {}}
            onPointerDown={() => {}}
            onFocus={onFocus}
            onBlur={() => {}}
        >
            <TooltipTrigger data-kind="save">
                <button type="button">Save</button>
            </TooltipTrigger>
            <TooltipContent className="custom" data-tip="yes">
                Saves a copy too
            </TooltipContent>
        </Tooltip>,
    );
    const control = page.getByRole("button", { name: "Save" });

    expect(control.element().getAttribute("data-kind")).toBe("save");
    expect(ref).toHaveBeenCalledWith(control.element().parentElement);
    expect(control.element().parentElement?.className).toContain("box");
    await userEvent.hover(control);
    await expect.poll(tipOf).not.toBeNull();
    expect(tipOf()?.className).toContain("custom");
    expect(tipOf()?.dataset["tip"]).toBe("yes");
    expect(onPointerEnter).toHaveBeenCalled();
    (control.element() as HTMLElement).focus();
    expect(onFocus).toHaveBeenCalled();
});

test("a TooltipContent outside a Tooltip says so", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => mount(<TooltipContent />)).toThrow("TooltipContent must be inside a Tooltip.");
    quiet.mockRestore();
});

test("a paragraph may hold it", async () => {
    const errors = vi.spyOn(console, "error");
    mount(
        <p>
            Saved{" "}
            <TooltipModule label="Today at 10:00" openDelay={0}>
                <button type="button">just now</button>
            </TooltipModule>
        </p>,
    );

    await userEvent.hover(page.getByRole("button", { name: "just now" }));
    await expect.poll(tipOf).not.toBeNull();

    expect(tipOf()?.tagName).toBe("SPAN");
    expect(errors.mock.calls.join()).not.toContain("descendant");
    errors.mockRestore();
});

test("what describes the control anew while the words show stays when they hide", async () => {
    const field = (describedBy: string | undefined) => (
        <>
            <TooltipModule label="Help">
                <input aria-label="Name" aria-describedby={describedBy} />
            </TooltipModule>
            <button type="button">Next</button>
        </>
    );
    const { redraw } = mount(field(undefined));
    const input = page.getByRole("textbox").element();

    await userEvent.tab();
    await expect.poll(tipOf).not.toBeNull();
    const tip = tipOf()?.id ?? "";
    redraw(field("error"));
    await expect
        .poll(() => input.getAttribute("aria-describedby"))
        .toBe(`error ${tip}`);
    await userEvent.tab();
    await expect.poll(tipOf).toBeNull();
    expect(input.getAttribute("aria-describedby")).toBe("error");

    await userEvent.tab({ shift: true });
    await expect.poll(tipOf).not.toBeNull();
    redraw(field(undefined));
    await expect.poll(() => input.getAttribute("aria-describedby")).toBe(tip);
    // Taken off in the moment the words hide.
    act(() => {
        input.removeAttribute("aria-describedby");
        (input as HTMLElement).blur();
    });
    await expect.poll(tipOf).toBeNull();
    expect(input.hasAttribute("aria-describedby")).toBe(false);
});

test("Escape keeps the words hidden while the wait of the pointer is not over", async () => {
    mount(
        <TooltipModule label="Help">
            <button type="button">Save</button>
        </TooltipModule>,
    );
    await userEvent.tab();
    await expect.poll(tipOf).not.toBeNull();

    await userEvent.hover(page.getByRole("button", { name: "Save" }));
    await userEvent.keyboard("{Escape}");
    await wait(450);

    expect(tipOf()).toBeNull();
});

test("the words describe the control inside the box of a renderer", async () => {
    mount(
        <TooltipModule label="Help">
            <div data-ui-node="save">
                <button type="button">Save</button>
            </div>
        </TooltipModule>,
    );

    await userEvent.tab();
    await expect.poll(tipOf).not.toBeNull();

    const control = page.getByRole("button", { name: "Save" }).element();
    expect(control.getAttribute("aria-describedby")).toBe(tipOf()?.id);
    expect(control.parentElement?.hasAttribute("aria-describedby")).toBe(false);
});

test.each([
    ["Checkbox", "checkbox", <Checkbox key="a" label="In stock" />],
    ["Switch", "switch", <Switch key="b" label="In stock" />],
    ["Input", "textbox", <Input key="c" label="In stock" />],
    [
        "RadioGroup",
        "radiogroup",
        <RadioGroup key="d" label="In stock" options={["Yes", "No"]} />,
    ],
] as const)(
    "the words describe the control of a %s with a label, and not the box around it",
    async (_, role, control) => {
        const { host } = mount(
            <TooltipModule label="Ready to send">{control}</TooltipModule>,
        );

        await userEvent.tab();
        await expect.poll(tipOf).not.toBeNull();

        expect(page.getByRole(role).element()).toHaveAccessibleDescription("Ready to send");
        expect(host.querySelectorAll("[aria-describedby]")).toHaveLength(1);
    },
);

test("the words of a field that was tapped hide when focus goes to the next one", async () => {
    mount(
        <>
            <TooltipModule label="Help">
                <input aria-label="Name" />
            </TooltipModule>
            <input aria-label="City" />
        </>,
    );
    const name = page.getByRole("textbox", { name: "Name" });
    const field = name.element().getBoundingClientRect();
    const frame = (window.frameElement as Element).getBoundingClientRect();
    const scale = frame.width / window.innerWidth;
    const session = cdp() as unknown as {
        readonly send: (method: string, params: object) => Promise<unknown>;
    };
    await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [
            {
                x: frame.left + (field.left + field.width / 2) * scale,
                y: frame.top + (field.top + field.height / 2) * scale,
            },
        ],
    });
    await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
    });
    await expect.element(name).toHaveFocus();
    await expect.poll(tipOf).not.toBeNull();

    // As the key for the next field on the keyboard of a phone does.
    act(() => {
        (
            page.getByRole("textbox", { name: "City" }).element() as HTMLElement
        ).focus();
    });
    await expect.poll(tipOf).toBeNull();
});

test("the words describe a control that is only text", async () => {
    mount(
        <TooltipModule label="Today at 10:00" openDelay={0}>
            <span>just now</span>
        </TooltipModule>,
    );
    const control = page.getByText("just now");

    await userEvent.hover(control);
    await expect.poll(tipOf).not.toBeNull();

    expect(control.element().getAttribute("aria-describedby")).toBe(
        tipOf()?.id,
    );
});

test("the words are beside and describe the control that took the place of another", async () => {
    const control = (sent: boolean) => (
        <TooltipModule label="Help" openDelay={0}>
            {sent ? (
                <a href="#sent">See it</a>
            ) : (
                <button type="button">Send</button>
            )}
        </TooltipModule>
    );
    const { redraw } = mount(control(false));
    redraw(control(true));
    const link = page.getByRole("link", { name: "See it" }).element();

    await userEvent.tab();
    await expect.poll(tipOf).not.toBeNull();

    expect(link.getAttribute("aria-describedby")).toBe(tipOf()?.id);
    expect(tipOf()?.style.getPropertyValue("--anchor-width")).toBe(
        `${String(link.getBoundingClientRect().width)}px`,
    );
});

test.each([
    { by: "the focus", hovers: false, focuses: false, stays: false },
    { by: "the pointer", hovers: true, focuses: false, stays: true },
    { by: "the next control", hovers: false, focuses: true, stays: true },
])(
    "the words of a control removed with the focus stay only for $by",
    async ({ hovers, focuses, stays }) => {
        const control = (sent: boolean) => (
            <>
                <TooltipModule label="Help" openDelay={0}>
                    {sent ? (
                        <input aria-label="Sent" autoFocus={focuses} />
                    ) : (
                        <button type="button">Send</button>
                    )}
                </TooltipModule>
                <div style={{ height: 300 }} />
                <button type="button">Away</button>
            </>
        );
        const { redraw } = mount(control(false));
        await userEvent.hover(
            page.getByRole("button", { name: hovers ? "Send" : "Away" }),
        );
        await userEvent.tab();
        await expect.poll(tipOf).not.toBeNull();

        redraw(control(true));
        await wait(300);

        expect(tipOf() !== null).toBe(stays);
    },
);
