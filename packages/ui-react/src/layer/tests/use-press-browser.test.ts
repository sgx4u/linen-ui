import {
    Activity,
    createElement,
    useLayoutEffect,
    type ReactElement,
} from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createChangePipeline } from "@linen-ui/core";
import type { PartBindingsType } from "@linen-ui/core";
import { Part } from "../part.js";
import { usePress, type UsePressInputType } from "../use-press.js";

const host = document.createElement("div");
let seen: PartBindingsType;
let draw: (input: UsePressInputType, mode?: "visible" | "hidden") => void;
let unmount: () => void;

/** A Part bound by `usePress`, which reports its bindings. */
function Pressed(props: {
    readonly input: UsePressInputType;
    readonly report: (bindings: PartBindingsType) => void;
}): ReactElement {
    const { input, report } = props;
    const bindings = usePress(input);
    useLayoutEffect(() => {
        report(bindings);
    });

    return createElement(Part, { element: "div", bindings, className: "" });
}

beforeEach(() => {
    document.body.append(host);
    const root = createRoot(host);
    draw = (input, mode = "visible") => {
        flushSync(() => {
            root.render(
                createElement(Activity, {
                    mode,
                    children: createElement(Pressed, { input, report }),
                }),
            );
        });
    };
    unmount = () => {
        root.unmount();
    };
});

afterEach(() => {
    unmount();
    host.remove();
});

/** Keeps the bindings of the last render. */
const report = (bindings: PartBindingsType): void => {
    seen = bindings;
};
/** Presses the Part. */
const click = (): void => {
    (host.firstElementChild as HTMLElement).click();
};

test("a new onPress keeps the bindings and is the one that runs", () => {
    const first = vi.fn();
    const second = vi.fn();
    const pipeline = createChangePipeline({ pending: false });
    draw({ pipeline, busyAnnouncement: "Busy", onPress: first });
    const before = seen;

    draw({ pipeline, busyAnnouncement: "Busy", onPress: second });
    click();

    expect(seen).toBe(before);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
});

test.each([
    { disabled: true },
    { focusableWhenDisabled: true },
    { element: "link" },
    { origin: "agent" },
    { busyAnnouncement: "Saving" },
    { pipeline: createChangePipeline({ pending: false }) },
] satisfies Partial<UsePressInputType>[])(
    "a change of %o binds again",
    (change) => {
        const input: UsePressInputType = {
            pipeline: createChangePipeline({ pending: false }),
            busyAnnouncement: "Busy",
            onPress: () => undefined,
        };
        draw(input);
        const before = seen;

        draw({ ...input, ...change });

        expect(seen).not.toBe(before);
    },
);

test("a press still pending on replaced bindings ends when the Part leaves", () => {
    const pipeline = createChangePipeline({ pending: false });
    const input: UsePressInputType = {
        pipeline,
        busyAnnouncement: "Busy",
        onPress: () => new Promise(() => undefined),
    };
    draw(input);
    click();
    draw({ ...input, disabled: true });
    expect(pipeline.get("pending")).toBe(true);

    unmount();

    expect(pipeline.get("pending")).toBe(false);
});

test("a press still pending ends when an Activity hides the Part", async () => {
    const pipeline = createChangePipeline({ pending: false });
    const input: UsePressInputType = {
        pipeline,
        busyAnnouncement: "Busy",
        onPress: () => new Promise(() => undefined),
    };
    draw(input);
    click();
    expect(pipeline.get("pending")).toBe(true);

    draw(input, "hidden");

    await expect.poll(() => pipeline.get("pending")).toBe(false);
});

test("onPress gets the click of React, also from a key", () => {
    const pipeline = createChangePipeline({ pending: false });
    const types: string[] = [];
    draw({
        pipeline,
        busyAnnouncement: "Busy",
        onPress: (event) => {
            types.push(event.type);
            expect(event.currentTarget).toBe(host.firstElementChild);
            expect(event.isDefaultPrevented()).toBe(false);
            event.preventDefault();
        },
    });
    const part = host.firstElementChild as HTMLElement;

    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    part.dispatchEvent(click);
    part.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );

    expect(types).toEqual(["click", "click"]);
    expect(click.defaultPrevented).toBe(true);
});
