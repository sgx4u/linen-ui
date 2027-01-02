import { act, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import {
    Trace,
    TraceContent,
    TraceDescription,
    TraceIcon,
    TraceItem,
    TraceLine,
    TraceLink,
    TraceTitle,
    TraceTrigger,
    type TraceItemPropsType,
} from "../trace.js";

/** A Trace of one item that opens. */
function One(props: TraceItemPropsType): ReactElement {
    return (
        <Trace>
            <TraceItem {...props}>
                <TraceTrigger>
                    <TraceTitle>Edited 2 files</TraceTitle>
                </TraceTrigger>
                <TraceContent>page.tsx</TraceContent>
            </TraceItem>
        </Trace>
    );
}

test("a line that opens says whether it is open", () => {
    const onOpenChange = vi.fn();
    const { host } = mount(<One onOpenChange={onOpenChange} />);
    const button = host.querySelector("button") as HTMLElement;
    expect(host.querySelector("ul")?.getAttribute("role")).toBe("list");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.textContent).toBe("Edited 2 files");

    act(() => {
        button.click();
    });

    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(onOpenChange.mock.calls).toEqual([[true]]);
});

test("an item starts open, or is open while it runs, until the reader chooses", () => {
    const { host, redraw } = mount(<One defaultOpen />);
    const isOpen = (): string | null | undefined =>
        host.querySelector("button")?.getAttribute("aria-expanded");
    /** Draws the item again with other Props. */
    const draw = (key: string, props: TraceItemPropsType): void => {
        redraw(<One key={key} {...props} />);
    };
    expect(isOpen()).toBe("true");

    draw("run", { openWhileRunning: true, status: "running" });
    expect(isOpen()).toBe("true");
    draw("run", { openWhileRunning: true });
    expect(isOpen()).toBe("false");

    draw("chosen", { openWhileRunning: true, status: "running" });
    act(() => {
        host.querySelector("button")?.click();
    });
    expect(isOpen()).toBe("false");
    draw("chosen", { openWhileRunning: true, status: "running", open: true });
    expect(isOpen()).toBe("true");
});

test.each(["done", "running", "error", "pending"] as const)(
    "a line without an icon of its own has one for %s",
    (status) => {
        const { host } = mount(
            <Trace>
                <TraceItem status={status}>
                    <TraceLine>
                        <TraceIcon />
                        <TraceTitle>Tests</TraceTitle>
                        <TraceDescription>8s</TraceDescription>
                    </TraceLine>
                </TraceItem>
            </Trace>,
        );

        const icon = host.querySelector("[data-slot=trace-icon]");
        expect(icon?.getAttribute("aria-hidden")).toBe("true");
        expect(icon?.querySelector("svg")).not.toBeNull();
        expect(host.querySelector("li")?.dataset["status"]).toBe(status);
        expect(host.querySelector("button")).toBeNull();
    },
);

test("an icon left out by a condition is one for the state", () => {
    const { host } = mount(
        <Trace>
            <TraceItem>
                <TraceLine>
                    <TraceIcon>{false}</TraceIcon>
                    <TraceTitle>Tests</TraceTitle>
                </TraceLine>
            </TraceItem>
        </Trace>,
    );

    expect(host.querySelector("[data-slot=trace-icon] svg")).not.toBeNull();
});

test("a link says that it opens a new tab, and cannot run script", () => {
    const { host } = mount(
        <Trace>
            <TraceItem>
                <TraceLink href="https://react.dev" target="_blank">
                    <TraceTitle>React</TraceTitle>
                </TraceLink>
            </TraceItem>
            <TraceItem>
                <TraceLink href="javascript:alert(1)">
                    <TraceTitle>Bad</TraceTitle>
                </TraceLink>
            </TraceItem>
        </Trace>,
    );

    const [away, bad] = host.querySelectorAll("a");
    expect(away?.textContent).toBe("React(opens in a new tab)");
    expect(away?.target).toBe("_blank");
    expect(bad?.hasAttribute("href")).toBe(false);
    expect(bad?.target).toBe("");
});

test("a line and what it opens hold the hidden words in them", () => {
    const { host } = mount(<One />);

    // Else those words make the page scroll while something slides open.
    for (const slot of ["trace-item", "collapsible-content-wrapper"]) {
        const box = host.querySelector(`[data-slot=${slot}]`);
        expect(box?.classList.contains("relative")).toBe(true);
    }
});
