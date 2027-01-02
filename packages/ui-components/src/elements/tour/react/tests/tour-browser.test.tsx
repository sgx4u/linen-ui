import { createRef, useEffect, useRef } from "react";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import {
    tourDefinition,
    tourPartClassName,
} from "../../core/tour-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { ClickAwayListener } from "../../../click-away-listener/react/click-away-listener.js";
import {
    TourModule,
    type TourStepType,
} from "../../../../modules/tour-module/react/tour-module.js";
import {
    TourActions,
    TourBody,
    TourContent,
    TourDescription,
    TourNext,
    TourPrevious,
    TourProgress,
    Tour,
    TourSkip,
    TourTitle,
} from "../tour.js";

const steps: readonly TourStepType[] = [
    { target: "#search", title: "Search", content: "Finds any page." },
    { target: "#new", title: "New page", side: "right" },
    { target: "#far", title: "Far away", side: "top" },
];

/** A page with the parts the Tour is about. */
function Parts({ onSearch }: { readonly onSearch?: () => void }) {
    return (
        <div style={{ padding: 40 }}>
            <button id="search" type="button" onClick={onSearch}>
                Find
            </button>
            <button id="new" type="button">
                Add
            </button>
            <div style={{ height: 2000 }} />
            <span id="far">Here</span>
        </div>
    );
}

/** The card of the Tour, or `null` when it is gone. */
function card(): Element | null {
    return document.querySelector("[role=dialog]");
}

test("the card goes from part to part with focus in it, and Done ends the Tour", async () => {
    const onStepChange = vi.fn();
    const onOpenChange = vi.fn();
    const onSearch = vi.fn();
    const { host } = mount(
        <>
            <Parts onSearch={onSearch} />
            <TourModule
                defaultOpen
                steps={steps}
                onStepChange={onStepChange}
                onOpenChange={onOpenChange}
            />
        </>,
    );
    const dialog = page.getByRole("dialog", { name: "Search" });
    await expect
        .poll(() => card()?.contains(document.activeElement))
        .toBe(true);
    expect(dialog.element().textContent).toContain("1 / 3");
    const description = dialog.element().getAttribute("aria-describedby");
    expect(document.getElementById(description as string)?.textContent).toBe("Finds any page.");
    expect(conformanceOf(tourDefinition).run({ root: host })).toEqual([]);
    const light = host.querySelector("[popover]") as HTMLElement;
    const search = document.querySelector("#search") as HTMLElement;
    expect(parseFloat(light.style.left)).toBeCloseTo(
        search.getBoundingClientRect().left - 6,
        0,
    );
    expect(parseFloat(light.style.width)).toBeCloseTo(
        search.getBoundingClientRect().width + 12,
        0,
    );
    expect(page.getByRole("button", { name: "Back" }).all()).toHaveLength(0);

    await userEvent.click(page.getByRole("button", { name: "Next" }));
    expect(onStepChange).toHaveBeenLastCalledWith(1);
    await userEvent.click(page.getByRole("button", { name: "Next" }));
    const far = document.querySelector("#far") as HTMLElement;
    await expect
        .poll(() => far.getBoundingClientRect().top)
        .toBeLessThan(window.innerHeight);
    expect(page.getByRole("button", { name: "Skip" }).all()).toHaveLength(0);

    // Back to the first stop, where the Back button goes: focus stays in the card.
    await userEvent.click(page.getByRole("button", { name: "Back" }));
    expect(onStepChange).toHaveBeenLastCalledWith(1);
    await userEvent.click(page.getByRole("button", { name: "Back" }));
    expect(card()?.contains(document.activeElement)).toBe(true);

    await userEvent.click(search);
    expect(onSearch).toHaveBeenCalledOnce();

    await userEvent.click(page.getByRole("button", { name: "Next" }));
    await userEvent.click(page.getByRole("button", { name: "Next" }));
    await userEvent.click(page.getByRole("button", { name: "Done" }));

    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await expect.poll(card).toBeNull();
});

test("Skip and Escape end the Tour, and focus goes back to where it was", async () => {
    const onOpenChange = vi.fn();
    const tour = (open: boolean) => (
        <>
            <Parts />
            <TourModule
                open={open}
                steps={steps}
                contentProps={{ padding: 0 }}
                labels={{ back: "B", next: "N", done: "D", skip: "S" }}
                onOpenChange={onOpenChange}
            />
        </>
    );
    const { redraw } = mount(tour(false));
    const find = page.getByRole("button", { name: "Find" }).element();
    expect(card()).toBeNull();
    (find as HTMLElement).focus();

    redraw(tour(true));
    await expect
        .poll(() => card()?.contains(document.activeElement))
        .toBe(true);
    // A key other than Escape does nothing.
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.click(page.getByRole("button", { name: "S" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    onOpenChange.mockClear();
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    redraw(tour(false));
    await expect.poll(card).toBeNull();
    expect(document.activeElement).toBe(find);
});

test("the stop of the parent is the stop that is shown", async () => {
    const onStepChange = vi.fn();
    mount(
        <>
            <Parts />
            <TourModule
                defaultOpen
                step={1}
                steps={steps}
                onStepChange={onStepChange}
            />
        </>,
    );

    await userEvent.click(page.getByRole("button", { name: "Back" }));

    expect(onStepChange).toHaveBeenLastCalledWith(0);
    expect(page.getByRole("dialog", { name: "New page" }).all()).toHaveLength(
        1,
    );
});

test("a server draws the card of an open Tour, and nothing of a closed one", () => {
    expect(renderToString(<TourModule defaultOpen steps={steps} />)).toContain("Finds any page.");
    expect(renderToString(<TourModule steps={steps} />)).toBe("");
});

test("the Parts compose a card with words of the caller, and no description it does not draw", async () => {
    const onClick = vi.fn();
    const content = createRef<HTMLDivElement>();
    mount(
        <>
            <Parts />
            <Tour defaultOpen steps={steps}>
                <TourContent
                    className="mine"
                    id="card"
                    ref={content}
                    onKeyDown={(event) => {
                        if (event.shiftKey) event.preventDefault();
                    }}
                >
                    <TourBody>
                        <TourTitle />
                        <TourProgress className="count">Start</TourProgress>
                    </TourBody>
                    <TourActions className="row">
                        <TourNext onClick={onClick}>Onward</TourNext>
                        <TourPrevious>Earlier</TourPrevious>
                        <TourSkip>Leave</TourSkip>
                    </TourActions>
                </TourContent>
            </Tour>
        </>,
    );
    const dialog = page.getByRole("dialog", { name: "Search" }).element();
    await expect.poll(() => dialog.contains(document.activeElement)).toBe(true);
    expect(content.current).toBe(dialog);
    expect(dialog.id).toBe("card");
    expect(dialog.className).toContain("mine");
    expect(dialog.hasAttribute("aria-describedby")).toBe(false);
    expect(dialog.querySelector("p")?.className).toContain("count");

    await userEvent.click(page.getByRole("button", { name: "Onward" }));
    expect(onClick).toHaveBeenCalledOnce();
    await userEvent.click(page.getByRole("button", { name: "Earlier" }));
    await userEvent.keyboard("{Shift>}{Escape}{/Shift}");
    expect(card()).not.toBeNull();
    await userEvent.click(page.getByRole("button", { name: "Leave" }));
    await expect.poll(card).toBeNull();
});

test("the description of the card is its own words, and a Part needs its root", () => {
    mount(
        <Tour defaultOpen steps={steps}>
            <TourContent aria-label="Help">
                <TourDescription>Own words</TourDescription>
            </TourContent>
        </Tour>,
    );
    const id = card()?.getAttribute("aria-describedby") as string;
    expect(document.getElementById(id)?.textContent).toBe("Own words");

    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => mount(<TourNext />)).toThrow("TourNext must be inside a Tour.");
    spy.mockRestore();
});

test("a Tour that is shown again starts at its first stop, unless the parent holds the stop", async () => {
    const onStepChange = vi.fn();
    /** A Tour whose parent shows it, with a stop of its own or not. */
    const tour = (open: boolean, step?: number) => (
        <>
            <Parts />
            <TourModule
                steps={steps}
                open={open}
                step={step}
                onStepChange={onStepChange}
            />
        </>
    );
    const { redraw } = mount(tour(true));
    await userEvent.click(page.getByRole("button", { name: "Next" }));
    await userEvent.click(page.getByRole("button", { name: "Next" }));
    expect(card()?.textContent).toContain("3 / 3");

    redraw(tour(false));
    await expect.poll(card).toBeNull();
    redraw(tour(true));
    expect(card()?.textContent).toContain("1 / 3");
    // The user went nowhere, so nobody is told.
    expect(onStepChange).toHaveBeenCalledTimes(2);

    redraw(tour(false, 1));
    await expect.poll(card).toBeNull();
    redraw(tour(true, 1));
    expect(card()?.textContent).toContain("2 / 3");
});

test("a step past the end shows the last stop, and no stops show nothing", async () => {
    const { redraw } = mount(
        <>
            <Parts />
            <TourModule open step={5} steps={steps.slice(0, 2)} />
        </>,
    );
    await expect
        .element(page.getByRole("dialog", { name: "New page" }))
        .toBeInTheDocument();

    redraw(
        <>
            <Parts />
            <TourModule open step={5} steps={[]} />
        </>,
    );
    await expect.poll(card).toBeNull();
});

test("a Tour composed by hand with no stops shows nothing", () => {
    mount(
        <Tour open steps={[]}>
            <TourContent>
                <TourTitle />
            </TourContent>
        </Tour>,
    );

    expect(card()).toBeNull();
});

test("Escape ends the Tour from the part under the light, after what is open above it", async () => {
    const onClickAway = vi.fn();
    /** A Tour, with a layer that opened over it or without. */
    const view = (above: boolean) => (
        <>
            <Parts />
            <TourModule defaultOpen steps={steps} />
            {above && (
                <ClickAwayListener onClickAway={onClickAway}>
                    <div>Results</div>
                </ClickAwayListener>
            )}
        </>
    );
    const { redraw } = mount(view(false));
    await expect
        .poll(() => card()?.contains(document.activeElement))
        .toBe(true);

    await userEvent.click(page.getByRole("button", { name: "Find" }));
    expect(card()?.contains(document.activeElement)).toBe(false);
    expect(card()?.getAttribute("data-state")).toBe("open");
    redraw(view(true));
    await userEvent.keyboard("{Escape}");
    expect(onClickAway).toHaveBeenCalledOnce();
    expect(card()?.getAttribute("data-state")).toBe("open");

    redraw(view(false));
    await userEvent.keyboard("{Escape}");
    await expect.poll(card).toBeNull();
});

test("Back to the first stop keeps focus in the card when it is its first button", async () => {
    mount(
        <>
            <Parts />
            <Tour defaultOpen defaultStep={1} steps={steps}>
                <TourContent>
                    <TourTitle />
                    <TourActions>
                        <TourPrevious />
                        <TourNext />
                    </TourActions>
                </TourContent>
            </Tour>
        </>,
    );
    const back = page.getByRole("button", { name: "Back" });
    await expect.element(back).toHaveFocus();

    await userEvent.keyboard("{Enter}");

    await expect.element(back).not.toBeInTheDocument();
    expect(card()?.contains(document.activeElement)).toBe(true);
});

test("the description is small and quiet", () => {
    expect(tourPartClassName("description").split(" ")).toEqual([
        "text-sm",
        "text-muted-foreground",
    ]);
});

test("a stop whose part is missing or hidden has its card in the middle of the window", async () => {
    const draw = (step: number) => (
        <>
            <Parts />
            <p id="hidden" hidden>
                Later
            </p>
            <TourModule
                open
                step={step}
                steps={[
                    { target: "#search", title: "Search" },
                    { target: "#gone", title: "Gone" },
                    { target: "#hidden", title: "Hidden" },
                ]}
            />
        </>
    );
    const { redraw } = mount(draw(1));
    await stylePage();
    /** How far the middle of the card is from the middle of the window. */
    const offCenter = () => {
        const box = (card() as HTMLElement).getBoundingClientRect();

        return Math.max(
            Math.abs(
                box.left +
                    box.width / 2 -
                    document.documentElement.clientWidth / 2,
            ),
            Math.abs(box.top + box.height / 2 - innerHeight / 2),
        );
    };
    const light = () =>
        document.querySelector<HTMLElement>("[data-slot=tour-spotlight]")?.style
            .width;

    await expect.poll(offCenter).toBeLessThan(1);
    expect(card()?.contains(document.activeElement)).toBe(true);
    redraw(draw(0));
    await expect.poll(offCenter).toBeGreaterThan(50);
    expect(light()).not.toBe("");
    // The place beside the part before is let go of.
    redraw(draw(2));
    await expect.poll(offCenter).toBeLessThan(1);
    expect(light()).toBe("");
});

test("Parts whose children draw nothing have their own words", () => {
    mount(
        <Tour
            defaultOpen
            defaultStep={1}
            steps={[
                steps[0]!,
                { target: "#new", title: "New page", content: "Adds one." },
                steps[2]!,
            ]}
        >
            <TourContent>
                <TourProgress>{false}</TourProgress>
                <TourTitle>{false}</TourTitle>
                <TourDescription>{false}</TourDescription>
                <TourNext>{false}</TourNext>
                <TourPrevious>{false}</TourPrevious>
                <TourSkip label="Leave">{false}</TourSkip>
            </TourContent>
        </Tour>,
    );

    expect(card()).toHaveAccessibleName("New page");
    expect(card()).toHaveAccessibleDescription("Adds one.");
    expect(card()?.querySelector("p")?.textContent).toBe("2 / 3");
    expect(
        [...card()!.querySelectorAll("button")].map(
            ({ textContent }) => textContent,
        ),
    ).toEqual(["Next", "Back", "Leave"]);
});

test("the title is your children in place of the title of the stop", () => {
    mount(
        <Tour defaultOpen steps={steps}>
            <TourContent>
                <TourTitle>Look for a page</TourTitle>
            </TourContent>
        </Tour>,
    );

    expect(card()).toHaveAccessibleName("Look for a page");
});

test("the ref of the card holds it in the first effect of the app", () => {
    const seen = vi.fn();
    /** Reads the ref as it mounts. */
    function App() {
        const content = useRef<HTMLDivElement>(null);
        useEffect(() => {
            seen(content.current);
        }, []);

        return (
            <Tour defaultOpen steps={steps}>
                <TourContent ref={content}>
                    <TourTitle />
                </TourContent>
            </Tour>
        );
    }
    mount(<App />);

    expect(card()).not.toBeNull();
    expect(seen.mock.calls).toEqual([[card()]]);
});
