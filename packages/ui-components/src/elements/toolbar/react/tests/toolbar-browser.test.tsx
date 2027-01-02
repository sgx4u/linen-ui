import { act, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { AutoCompleteModule } from "../../../../modules/auto-complete-module/react/auto-complete-module.js";
import { SelectModule } from "../../../../modules/select-module/react/select-module.js";
import { Button } from "../../../button/react/button.js";
import {
    ToggleGroup,
    ToggleGroupItem,
} from "../../../toggle-group/react/toggle-group.js";
import {
    Toolbar,
    ToolbarGroup,
    ToolbarSeparator,
    type ToolbarPropsType,
} from "../toolbar.js";

/** Mounts a button, a toggle group, a field and a button, with a field after. */
function drawn(props: Partial<ToolbarPropsType> = {}) {
    const { host } = mount(
        <>
            <Toolbar label="Format" {...props}>
                <button type="button">Undo</button>
                <button type="button" disabled>
                    Redo
                </button>
                <ToolbarSeparator />
                <ToggleGroup label="Alignment">
                    <ToggleGroupItem value="start" size="md">
                        Start
                    </ToggleGroupItem>
                    <ToggleGroupItem value="end" size="md">
                        End
                    </ToggleGroupItem>
                </ToggleGroup>
                <input aria-label="Search" defaultValue="ab" />
                <ToolbarGroup label="Share">
                    <button type="button">Link</button>
                </ToolbarGroup>
            </Toolbar>
            <input aria-label="After" />
        </>,
    );
    const bar = host.querySelector("[role=toolbar]") as HTMLElement;
    /** The control of a name. */
    const control = (name: string): HTMLElement =>
        [...host.querySelectorAll<HTMLElement>("button, input")].find(
            (one) =>
                (one.getAttribute("aria-label") ?? one.textContent) === name,
        ) as HTMLElement;
    /** The name of what has focus. */
    const focused = (): string | null =>
        document.activeElement?.getAttribute("aria-label") ??
        document.activeElement?.textContent ??
        null;

    return { bar, control, focused };
}

/** Presses keys and lets React follow. */
async function press(keys: string): Promise<void> {
    await act(async () => {
        await userEvent.keyboard(keys);
    });
}

test("one control is in the Tab order, the last one that had focus", async () => {
    const { bar, control, focused } = drawn();
    const stops = () =>
        [...bar.querySelectorAll<HTMLElement>("button:enabled, input")]
            .filter((one) => one.tabIndex === 0)
            .map((one) => one.textContent || one.getAttribute("aria-label"));
    expect(stops()).toEqual(["Undo"]);

    act(() => {
        control("Undo").focus();
    });
    await press("{ArrowRight}{ArrowRight}");
    expect(focused()).toBe("End");
    expect(stops()).toEqual(["End"]);

    await press("{Tab}");
    expect(focused()).toBe("After");
    await press("{Shift>}{Tab}{/Shift}");
    expect(focused()).toBe("End");
});

test("a control that has focus from the start is the one in the Tab order", () => {
    const { host } = mount(
        <Toolbar label="Format">
            <Button>Undo</Button>
            <Button autoFocus>Redo</Button>
            <Button>Link</Button>
        </Toolbar>,
    );

    expect(document.activeElement?.textContent).toBe("Redo");
    expect(
        [...host.querySelectorAll("button")].map(({ tabIndex }) => tabIndex),
    ).toEqual([-1, 0, -1]);
});

test("Home, End and the arrows go round, and pass a disabled control", async () => {
    const { control, focused } = drawn();
    act(() => {
        control("Undo").focus();
    });

    await press("{ArrowLeft}");
    expect(focused()).toBe("Link");
    await press("{Home}");
    expect(focused()).toBe("Undo");
    await press("{End}{ArrowRight}");
    expect(focused()).toBe("Undo");
});

test("a field keeps the arrows until its caret is at an end", async () => {
    const { control, focused } = drawn();
    const field = control("Search") as HTMLInputElement;
    act(() => {
        field.focus();
        field.setSelectionRange(1, 1);
    });

    await press("{ArrowRight}");
    expect(focused()).toBe("Search");
    await press("{Home}");
    expect(focused()).toBe("Search");
    await press("{ArrowLeft}");
    expect(focused()).toBe("End");
});

test.each([
    { props: { dir: "rtl" }, key: "{ArrowLeft}" },
    { props: { orientation: "vertical" }, key: "{ArrowDown}" },
] as const)("$key goes on with $props", async ({ props, key }) => {
    const { bar, control, focused } = drawn(props);
    act(() => {
        control("Undo").focus();
    });

    await press(key);

    expect(focused()).toBe("Start");
    expect(bar.getAttribute("aria-orientation")).toBe(
        "orientation" in props ? "vertical" : "horizontal",
    );
});

/** The words of the option the keys are on, in a list that is open. */
function currentOption(): string | null | undefined {
    const id = document.activeElement?.getAttribute("aria-activedescendant");

    return id == null ? undefined : document.getElementById(id)?.textContent;
}

test.each([
    { orientation: "horizontal", key: "{End}", to: "Serif" },
    { orientation: "vertical", key: "{ArrowDown}", to: "Mono" },
] as const)(
    "the open list of a Select keeps its keys in a $orientation toolbar",
    async ({ orientation, key, to }) => {
        mount(
            <Toolbar label="Format" orientation={orientation}>
                <SelectModule
                    aria-label="Font"
                    options={["Inter", "Mono", "Serif"]}
                />
                <button type="button">Last</button>
            </Toolbar>,
        );
        const select = page.getByRole("combobox", { name: "Font" });
        await userEvent.click(select);
        await expect.element(select).toHaveAttribute("aria-expanded", "true");
        await press(key);

        await expect.poll(currentOption).toBe(to);
        await expect.element(select).toHaveAttribute("aria-expanded", "true");
        await press("{Escape}{End}");
        await expect
            .element(page.getByRole("button", { name: "Last" }))
            .toHaveFocus();
    },
);

test("the open list of an AutoComplete keeps its keys in a vertical toolbar", async () => {
    mount(
        <Toolbar label="Format" orientation="vertical">
            <AutoCompleteModule
                aria-label="Font"
                options={["Mono", "Mono wide"]}
            />
            <button type="button">Last</button>
        </Toolbar>,
    );
    const field = page.getByRole("combobox", { name: "Font" });
    await userEvent.type(field, "m");
    await expect.element(field).toHaveAttribute("aria-expanded", "true");
    await press("{ArrowDown}");

    await expect.element(field).toHaveFocus();
    await expect.poll(currentOption).toBe("Mono");
});

test("a control that is disabled gives its stop to the next", async () => {
    const { control } = drawn();

    act(() => {
        control("Undo").setAttribute("disabled", "");
    });

    await vi.waitFor(() => {
        expect(control("Start").tabIndex).toBe(0);
    });
});

test.each([
    {
        props: { orientation: "vertical" },
        on: "{ArrowDown}",
        back: "{ArrowUp}",
    },
    { props: { dir: "rtl" }, on: "{ArrowLeft}", back: "{ArrowRight}" },
] as const)(
    "a field keeps $on and $back until its caret is at that end",
    async ({ props, on, back }) => {
        const { control, focused } = drawn(props);
        const field = control("Search") as HTMLInputElement;
        /** Focuses the field with its caret at a place. */
        const at = (place: number): void => {
            act(() => {
                field.focus();
                field.setSelectionRange(place, place);
            });
        };

        at(1);
        await press(on);
        expect(focused()).toBe("Search");
        at(2);
        await press(on);
        expect(focused()).toBe("Link");
        at(0);
        await press(back);

        expect(focused()).toBe("End");
    },
);

test("a field keeps the arrows while an input method composes", () => {
    const { control, focused } = drawn();
    const field = control("Search") as HTMLInputElement;
    act(() => {
        field.focus();
        field.setSelectionRange(2, 2);
    });
    /** Presses the arrow to the right, with its caret at the end of the field. */
    const arrow = (isComposing: boolean): void => {
        act(() => {
            field.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "ArrowRight",
                    isComposing,
                    bubbles: true,
                    cancelable: true,
                }),
            );
        });
    };

    arrow(true);
    expect(focused()).toBe("Search");
    arrow(false);
    expect(focused()).toBe("Link");
});

test("a stop that a narrower page hides goes to the next control", async () => {
    const { host } = mount(
        <div style={{ width: 400, containerType: "inline-size" }}>
            <style>
                {"@container (width < 300px) { .wide { display: none } }"}
            </style>
            <Toolbar label="Edit">
                <button type="button" className="wide">
                    Undo
                </button>
                <button type="button">Copy</button>
                <button type="button">Paste</button>
            </Toolbar>
        </div>,
    );
    const stops = (): number[] =>
        [...host.querySelectorAll("button")].map((one) => one.tabIndex);
    expect(stops()).toEqual([0, -1, -1]);

    (host.firstElementChild as HTMLElement).style.width = "200px";

    await expect.poll(() => stops().slice(1)).toEqual([0, -1]);
});

test("a toolbar that is shown later has one stop", async () => {
    const { host } = mount(
        <div hidden>
            <Toolbar label="Edit">
                <button type="button">Copy</button>
                <button type="button">Paste</button>
            </Toolbar>
        </div>,
    );

    (host.firstElementChild as HTMLElement).hidden = false;

    await expect
        .poll(() =>
            [...host.querySelectorAll("button")].map((one) => one.tabIndex),
        )
        .toEqual([0, -1]);
});

test("a number field keeps the arrows, and Shift with an arrow stays", async () => {
    const { host } = mount(
        <Toolbar label="Size">
            <input type="number" aria-label="Width" defaultValue="2" />
            <button type="button">Fit</button>
        </Toolbar>,
    );
    const field = host.querySelector("input") as HTMLInputElement;
    const fit = host.querySelector("button") as HTMLButtonElement;

    act(() => field.focus());
    await press("{ArrowRight}");
    expect(document.activeElement).toBe(field);
    act(() => fit.focus());
    await press("{Shift>}{ArrowLeft}{/Shift}");

    expect(document.activeElement).toBe(fit);
});

test("the Tab key reaches a field that needs every arrow, and the arrows pass it by", async () => {
    const { host } = mount(
        <Toolbar label="Player">
            <button type="button">Play</button>
            <input type="range" aria-label="Volume" />
            <button type="button">Share</button>
        </Toolbar>,
    );
    const [play, volume, share] = host.querySelectorAll<HTMLElement>("button, input") as unknown as [
        HTMLElement,
        HTMLElement,
        HTMLElement,
    ];

    act(() => play.focus());
    await press("{ArrowRight}");
    expect(document.activeElement).toBe(share);
    expect([play, volume, share].map((item) => item.tabIndex)).toEqual([
        -1, 0, 0,
    ]);

    await press("{Shift>}{Tab}{/Shift}");
    expect(document.activeElement).toBe(volume);
    await press("{ArrowRight}");
    expect(document.activeElement).toBe(volume);
    // The way back into the bar is where it was left.
    expect([play, volume, share].map((item) => item.tabIndex)).toEqual([
        -1, 0, 0,
    ]);
});

/** A toolbar whose middle Button is disabled by its own press. */
function Zoom(): ReactElement {
    const [zoom, setZoom] = useState(100);

    return (
        <>
            <Toolbar label="Zoom">
                <Button
                    disabled={zoom <= 100}
                    focusableWhenDisabled
                    onClick={() => {
                        setZoom(100);
                    }}
                >
                    Out
                </Button>
                <Button
                    disabled={zoom >= 200}
                    focusableWhenDisabled
                    onClick={() => {
                        setZoom(200);
                    }}
                >
                    In
                </Button>
                <Button>Fit</Button>
            </Toolbar>
            <input aria-label="After" />
        </>
    );
}

test.each([
    { key: "{ArrowRight}", to: "Fit" },
    { key: "{ArrowLeft}", to: "Out" },
    { key: "{Home}", to: "Out" },
    { key: "{End}", to: "Fit" },
])(
    "$key goes on from a control that its own press disabled",
    async ({ key, to }) => {
        const { host } = mount(<Zoom />);
        const button = (name: string): HTMLElement =>
            page
                .getByRole("button", { name, exact: true })
                .element() as HTMLElement;
        const stops = (): (string | null)[] =>
            [...host.querySelectorAll("button")]
                .filter((one) => one.tabIndex === 0)
                .map((one) => one.textContent);
        // One that starts disabled is no stop.
        expect(stops()).toEqual(["In"]);

        act(() => {
            button("In").focus();
        });
        await press("{Enter}");
        expect(button("In").ariaDisabled).toBe("true");
        expect(document.activeElement).toBe(button("In"));
        await vi.waitFor(() => {
            expect(stops()).toEqual(["In"]);
        });

        await press(key);
        expect(document.activeElement).toBe(button(to));
        expect(stops()).toEqual([to]);
    },
);

test("a control that is disabled gives its stop away once focus has left the toolbar", async () => {
    const { host } = mount(<Zoom />);
    const [out, zoomIn, fit] = host.querySelectorAll("button");
    act(() => {
        zoomIn!.focus();
    });
    await press("{Enter}{Tab}");

    await expect.element(page.getByLabelText("After")).toHaveFocus();
    expect([out, zoomIn, fit].map((one) => one!.tabIndex)).toEqual([0, -1, -1]);
});
