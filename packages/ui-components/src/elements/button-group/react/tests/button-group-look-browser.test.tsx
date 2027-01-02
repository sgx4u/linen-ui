import { createRef, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { draw, host } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { buttonProps } from "../../../button/core/button-definition.js";
import { Button } from "../../../button/react/button.js";
import { ButtonModule } from "../../../../modules/button-module/react/button-module.js";
import { popoverClassName } from "../../../popover/core/popover-definition.js";
import {
    ButtonGroup,
    ButtonGroupSeparator,
    type ButtonGroupPropsType,
} from "../button-group.js";

/** Draws a group with the CSS of its classes, and gives its buttons. */
function drawn(
    children: ReactNode,
    props?: ButtonGroupPropsType,
): readonly HTMLElement[] {
    draw(
        renderToStaticMarkup(
            <ButtonGroup label="Range" {...props}>
                {children}
            </ButtonGroup>,
        ),
    );

    return [...host.querySelectorAll<HTMLElement>("[data-slot=button]")];
}

/** Each corner, `o` when it is as round as that of a Button: top left and right, bottom right and left. */
function cornersOf(button: Element): string {
    const style = getComputedStyle(button);

    return [
        style.borderTopLeftRadius,
        style.borderTopRightRadius,
        style.borderBottomRightRadius,
        style.borderBottomLeftRadius,
    ]
        .map((radius) => ({ "0px": "-", "6px": "o" })[radius] ?? radius)
        .join("");
}

/** Buttons as they are in JSX, and as the Nodes of a Page document. */
const places = [
    ["in JSX", (button: ReactNode): ReactNode => button],
    [
        "in a Page document",
        (button: ReactNode): ReactNode => (
            <div style={{ display: "contents" }}>{button}</div>
        ),
    ],
] as const;

test.each(places)(
    "the ends of a group %s are round, and nothing between",
    (_, frame) => {
        /** The corners of each button of a group. */
        const corners = (
            count: number,
            props: ButtonGroupPropsType,
        ): readonly string[] => {
            const [one, two, three] = ["Day", "Week", "Year"].map((label) =>
                frame(<Button variant="outline" label={label} />),
            );

            return drawn(
                count === 1 ? (
                    one
                ) : (
                    <>
                        {one}
                        {two}
                        {three}
                    </>
                ),
                props,
            ).map(cornersOf);
        };

        expect(corners(3, {})).toEqual(["o--o", "----", "-oo-"]);
        expect(corners(3, { dir: "rtl" })).toEqual(["-oo-", "----", "o--o"]);
        expect(corners(3, { orientation: "column" })).toEqual([
            "oo--",
            "----",
            "--oo",
        ]);
        expect(corners(1, {})).toEqual(["oooo"]);
        expect(corners(1, { orientation: "column" })).toEqual(["oooo"]);
    },
);

test.each(places)(
    "a separator between buttons %s splits them into sets",
    (_, frame) => {
        const split = (props?: ButtonGroupPropsType): readonly HTMLElement[] =>
            drawn(
                <>
                    {frame(<Button label="Bold" />)}
                    {frame(<Button label="Italic" />)}
                    {frame(<ButtonGroupSeparator />)}
                    {frame(<Button label="Undo" />)}
                    {frame(<ButtonGroupSeparator className="size-4" />)}
                    {frame(<Button label="Copy" />)}
                    {frame(<Button label="Paste" />)}
                </>,
                props,
            );
        const ends = ["o--o", "-oo-", "oooo", "o--o", "-oo-"];
        const buttons = split();
        const [, italic, undo, copy] = buttons.map((button) =>
            button.getBoundingClientRect(),
        ) as [DOMRect, DOMRect, DOMRect, DOMRect];

        expect(buttons.map(cornersOf)).toEqual(ends);
        expect(undo.left - italic.right).toBeCloseTo(8, 1);
        expect(copy.left - undo.right).toBeCloseTo(16, 1);
        // The line is between joined buttons only.
        expect(
            buttons.map((button) => getComputedStyle(button).borderLeftWidth),
        ).toEqual(["0px", "1px", "0px", "0px", "1px"]);

        const column = split({ orientation: "column" });
        expect(column.map(cornersOf)).toEqual([
            "oo--",
            "--oo",
            "oooo",
            "oo--",
            "--oo",
        ]);
        expect(
            column[2]!.getBoundingClientRect().top -
                column[1]!.getBoundingClientRect().bottom,
        ).toBeCloseTo(8, 1);
    },
);

test("a separator after the layer of a button still ends its set", () => {
    const [bold, more] = drawn(
        <>
            <Button label="Bold" />
            <Button label="More" />
            <div popover="manual" />
            <ButtonGroupSeparator />
            <Button label="Undo" />
        </>,
    ) as [HTMLElement, HTMLElement];

    expect([bold, more].map(cornersOf)).toEqual(["o--o", "-oo-"]);
});

test("the end of a set stays round while the work of its button runs", async () => {
    const set = (
        <>
            <Button label="Bold" />
            <Button label="Sync" onClick={() => new Promise(() => undefined)} />
            <ButtonGroupSeparator />
            <Button label="Undo" />
            <ButtonModule
                variant="save"
                onClick={() => new Promise(() => undefined)}
            />
            <ButtonGroupSeparator />
            <Button label="Copy" />
        </>
    );
    // Brings the CSS of the classes.
    drawn(set);
    const { host: place } = mount(
        <ButtonGroup label="Edit">{set}</ButtonGroup>,
    );
    const buttons = [...place.querySelectorAll("button")];
    for (const at of [1, 3]) {
        buttons[at]!.click();
        await expect.poll(() => buttons[at]!.ariaBusy).toBe("true");
    }

    expect(buttons.map(cornersOf)).toEqual([
        "o--o",
        "-oo-",
        "o--o",
        "-oo-",
        "oooo",
    ]);
});

test.each([
    ["row", ["o--o", "-oo-", "o--o", "-oo-"]],
    ["column", ["oo--", "--oo", "oo--", "--oo"]],
] as const)(
    "a ButtonModule at the end of a set in a %s is round there",
    (orientation, ends) => {
        const place = draw(
            renderToStaticMarkup(
                <ButtonGroup
                    label="Edit"
                    orientation={orientation}
                    {...{ "data-target": "" }}
                >
                    <Button label="Bold" />
                    <ButtonModule variant="copy" text="Tea" />
                    <ButtonGroupSeparator />
                    <ButtonModule variant="save" />
                    <Button label="Undo" />
                    <ButtonModule variant="progress" label="Upload" />
                </ButtonGroup>,
            ),
        );

        // The last, a `progress` one, is not joined.
        expect([...place.querySelectorAll("button")].map(cornersOf)).toEqual([
            ...ends,
            "oooo",
        ]);
    },
);

test("a border is 1px in a group and outside it, and a Button without one gets none", () => {
    for (const variant of buttonProps.variant.values) {
        const alone = draw(
            renderToStaticMarkup(
                <Button
                    variant={variant}
                    label="Day"
                    {...{ "data-target": "" }}
                />,
            ),
        );
        const outlined = getComputedStyle(alone).borderTopWidth === "1px";
        expect(outlined).toBe(
            variant.endsWith("outline") || variant === "dark",
        );

        const [first] = drawn(<Button variant={variant} label="Day" />);
        expect(getComputedStyle(first!).borderWidth).toBe(
            outlined ? "1px" : "0px",
        );
    }
});

test("the buttons touch, and those of a column are equally wide", () => {
    const uneven = (
        <>
            <Button variant="outline" size="sm" label="Day" />
            <Button variant="outline" size="lg" label="A longer name" />
        </>
    );
    const box = (button: HTMLElement): DOMRect =>
        button.getBoundingClientRect();

    const [day, week] = drawn(uneven).map(box) as [DOMRect, DOMRect];
    // The 1px of the line between them is one border over the other.
    expect(day.right - week.left).toBeCloseTo(1, 1);

    const [top, bottom] = drawn(uneven, { orientation: "column" }).map(box) as [
        DOMRect,
        DOMRect,
    ];
    expect(top.bottom - bottom.top).toBeCloseTo(1, 1);
    expect(top.width).toBe(bottom.width);
});

test("the focused button is above the ones beside it", async () => {
    const [first, second] = drawn(
        <>
            <Button variant="outline" label="Day" />
            <Button variant="outline" label="Week" />
        </>,
    ) as [HTMLElement, HTMLElement];
    while (document.activeElement !== first) await userEvent.keyboard("{Tab}");

    expect(getComputedStyle(first).zIndex).toBe("1");
    expect(getComputedStyle(second).zIndex).toBe("auto");
});

test("an open layer in the group keeps the look of its own buttons", () => {
    const [last, inside] = drawn(
        <>
            <Button variant="outline" label="More" />
            <div popover="manual" className={popoverClassName()}>
                <Button variant="outline" label="Copy" />
            </div>
        </>,
    ) as [HTMLElement, HTMLElement];

    expect(cornersOf(last)).toBe("oooo");
    expect(cornersOf(inside)).toBe("oooo");
    expect(getComputedStyle(inside).borderWidth).toBe("1px");
    expect(getComputedStyle(inside.parentElement!).borderWidth).toBe("1px");
});

test("your classes win, and your attributes and ref reach the element", () => {
    const ref = createRef<HTMLDivElement>();
    const { host: place } = mount(
        <ButtonGroup
            ref={ref}
            label="Range"
            aria-label="Time range"
            id="range"
            className="flex-nowrap"
        />,
    );
    const group = place.firstElementChild!;

    expect(ref.current).toBe(group);
    expect(group.id).toBe("range");
    expect(group.getAttribute("aria-label")).toBe("Time range");
    expect(group.classList).toContain("flex-nowrap");
    expect(group.classList).not.toContain("flex-wrap");
});
