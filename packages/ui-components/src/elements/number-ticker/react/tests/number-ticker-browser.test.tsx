import { createRef } from "react";
import { expect, onTestFinished, test, vi } from "vitest";
import { cdp } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { NumberTicker, type NumberTickerPropsType } from "../number-ticker.js";

/** Mounts a number, and reads the digits that its columns show. */
function drawn(props: NumberTickerPropsType) {
    const { host } = mount(<NumberTicker {...props} />);
    const box = host.querySelector("[data-slot=number-ticker]") as HTMLElement;

    return {
        box,
        digits: () =>
            [
                ...box.querySelectorAll<HTMLElement>("[data-slot=number-ticker-digit] > span"),
            ].map((column) =>
                Math.abs(
                    Number.parseInt(
                        column.style.translate.split(" ")[1] ?? "0",
                    ),
                ),
            ),
    };
}

test("a number is read whole, and shown digit by digit", () => {
    const { box, digits } = drawn({
        value: 1204.5,
        format: { style: "currency", currency: "USD" },
        className: "text-4xl",
    });

    expect(box.firstElementChild?.textContent).toBe("$1,204.50");
    expect(digits()).toEqual([1, 2, 0, 4, 5, 0]);
    expect(box.className).toContain("text-4xl");
});

test("a copy of the words around it has the number once", async () => {
    const { host } = mount(
        <p>
            Total{" "}
            <NumberTicker
                value={1204.5}
                format={{ style: "currency", currency: "USD" }}
            />{" "}
            a year
        </p>,
    );
    await stylePage();
    getSelection()?.selectAllChildren(host);
    onTestFinished(() => {
        getSelection()?.removeAllRanges();
    });

    expect(getSelection()?.toString().replace(/\s+/g, " ")).toBe("Total $1,204.50 a year");
});

test("it starts from another number until it is in view", async () => {
    const { box, digits } = drawn({ value: 42, from: 10 });
    expect(digits()).toEqual([1, 0]);
    expect(box.firstElementChild?.textContent).toBe("42");

    await vi.waitFor(() => {
        expect(digits()).toEqual([4, 2]);
    });
});

test("the digits are the ones of the language", () => {
    const { box, digits } = drawn({ value: 25, locale: "ar-EG" });

    expect(digits()).toEqual([2, 5]);
    expect(box.textContent).toContain("٢");
});

test("out of view it keeps its first number, until `from` is taken away", async () => {
    const ref = createRef<HTMLSpanElement>();
    const ticker = (from: number | undefined) => (
        <div style={{ marginTop: 3000 }}>
            <NumberTicker ref={ref} value={42} from={from} />
        </div>
    );
    const { host, redraw } = mount(ticker(10));
    const shown = (): string =>
        [
            ...host.querySelectorAll<HTMLElement>("[data-slot=number-ticker-digit] > span"),
        ]
            .map((column) => column.style.translate)
            .join();
    expect(ref.current?.dataset["slot"]).toBe("number-ticker");
    const first = shown();
    // Long enough for the observer to say that it is not in view.
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(shown()).toBe(first);

    redraw(ticker(undefined));

    expect(shown()).not.toBe(first);
});

test("on paper it shows its number, also when it was never in view", async () => {
    const { host } = mount(
        <div style={{ marginTop: 3000 }}>
            <NumberTicker value={42} from={10} />
        </div>,
    );
    await stylePage();
    const columns = [
        ...host.querySelectorAll<HTMLElement>("[data-slot=number-ticker-digit] > span"),
    ];
    /** How many digits each column has moved up. */
    const shown = (): number[] =>
        columns.map((column) => {
            const line = column.getBoundingClientRect().height / 10;
            const top = column.parentElement?.getBoundingClientRect().top ?? 0;

            return Math.round(
                (top - column.getBoundingClientRect().top) / line,
            );
        });
    expect(shown()).toEqual([1, 0]);

    // As a print does: it tells the page, and draws it at once.
    window.dispatchEvent(new Event("beforeprint"));
    const session = cdp() as unknown as {
        send: (method: string, params: object) => Promise<unknown>;
    };
    await session.send("Emulation.setEmulatedMedia", { media: "print" });
    onTestFinished(async () => {
        await session.send("Emulation.setEmulatedMedia", { media: "" });
    });
    expect(matchMedia("print").matches).toBe(true);

    expect(shown()).toEqual([4, 2]);
});

test("the digits stand from left to right in a page read right to left", () => {
    const { host } = mount(
        <div dir="rtl">
            <NumberTicker
                value={108}
                format={{ style: "currency", currency: "USD" }}
                style={{ display: "inline-flex" }}
            />
        </div>,
    );
    const [first, last] = [
        ...host.querySelectorAll("[data-slot=number-ticker-digit]"),
    ].filter((_, index) => index === 0 || index === 2);

    expect(first?.getBoundingClientRect().left).toBeLessThan(
        last?.getBoundingClientRect().left as number,
    );
});

test("a ref that stays the same is called once", () => {
    const ref = vi.fn();
    const { redraw } = mount(<NumberTicker ref={ref} value={1} />);
    redraw(<NumberTicker ref={ref} value={2} />);

    expect(ref).toHaveBeenCalledOnce();
});
