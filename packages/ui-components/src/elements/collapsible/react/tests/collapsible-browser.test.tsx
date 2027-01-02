import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { collapsibleDefinition } from "../../core/collapsible-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { CollapsibleModule } from "../../../../modules/collapsible-module/react/collapsible-module.js";
import {
    CollapsibleContent,
    Collapsible,
    CollapsibleTrigger,
} from "../collapsible.js";

const titleOf = (host: HTMLElement): HTMLElement =>
    host.querySelector("button[aria-expanded]") as HTMLElement;
const boxOf = (host: HTMLElement): HTMLElement =>
    document.getElementById(
        titleOf(host).getAttribute("aria-controls") as string,
    ) as HTMLElement;
/** Whether the content is shown, and the button says so too. */
const isOpen = (host: HTMLElement): boolean => {
    const open = titleOf(host).getAttribute("aria-expanded") === "true";
    // The search of the browser does not look in a disabled one.
    const closed = titleOf(host).ariaDisabled === "true" ? "" : "until-found";
    expect(boxOf(host).getAttribute("hidden")).toBe(open ? null : closed);

    return open;
};

test("a press or the keyboard shows and hides the content, and says so once each time", async () => {
    const onOpenChange = vi.fn();
    const { host } = mount(
        <CollapsibleModule title="Shipping" onOpenChange={onOpenChange}>
            <p>Two days.</p>
        </CollapsibleModule>,
    );
    expect(isOpen(host)).toBe(false);

    await userEvent.click(page.getByText("Shipping"));
    expect(isOpen(host)).toBe(true);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    titleOf(host).focus();
    await userEvent.keyboard("{Enter}");
    expect(isOpen(host)).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(onOpenChange).toHaveBeenCalledTimes(2);
    expect(conformanceOf(collapsibleDefinition).run({ root: host })).toEqual(
        [],
    );
});

test("the heading level puts the title in a heading, and defaultOpen starts it open", () => {
    const { host } = mount(
        <CollapsibleModule title="Shipping" headingLevel={2} defaultOpen>
            Two days.
        </CollapsibleModule>,
    );

    expect(host.querySelector("h2 > button")?.textContent).toBe("Shipping");
    expect(isOpen(host)).toBe(true);
});

test("an opening by the search of the browser is reported to the parent", async () => {
    const onOpenChange = vi.fn();
    const { host } = mount(
        <CollapsibleModule title="Shipping" onOpenChange={onOpenChange}>
            Two days.
        </CollapsibleModule>,
    );

    boxOf(host).dispatchEvent(new Event("beforematch"));

    await vi.waitFor(() => {
        expect(onOpenChange).toHaveBeenCalledWith(true);
    });
});

test("a parent that holds it closed keeps it closed", async () => {
    const onOpenChange = vi.fn();
    const { host, redraw } = mount(
        <CollapsibleModule
            title="Shipping"
            open={false}
            onOpenChange={onOpenChange}
        >
            Two days.
        </CollapsibleModule>,
    );

    await userEvent.click(page.getByText("Shipping"));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(isOpen(host)).toBe(false);

    redraw(
        <CollapsibleModule title="Shipping" open onOpenChange={onOpenChange}>
            Two days.
        </CollapsibleModule>,
    );
    expect(isOpen(host)).toBe(true);
});

test("a disabled one is no tab stop and a press does nothing", () => {
    const onOpenChange = vi.fn();
    const { host } = mount(
        <CollapsibleModule
            title="Shipping"
            disabled
            onOpenChange={onOpenChange}
        >
            Two days.
        </CollapsibleModule>,
    );

    titleOf(host).click();

    expect(isOpen(host)).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(titleOf(host).getAttribute("aria-disabled")).toBe("true");
    expect(titleOf(host).tabIndex).toBe(-1);
});

test("the Parts take the props of their elements, and preventDefault keeps it closed", async () => {
    const { host } = mount(
        <Collapsible id="shipping" className="p-9">
            <CollapsibleTrigger
                hideArrow
                variant="primary"
                data-kind="title"
                onClick={(event) => {
                    event.preventDefault();
                }}
            >
                Shipping
            </CollapsibleTrigger>
            <CollapsibleContent className="px-9" lang="en">
                Two days.
            </CollapsibleContent>
        </Collapsible>,
    );

    await userEvent.click(page.getByText("Shipping"));

    expect(isOpen(host)).toBe(false);
    expect(host.querySelector("#shipping")?.className).toContain("p-9");
    expect(titleOf(host).dataset["kind"]).toBe("title");
    expect(host.querySelector("svg")).toBeNull();
    const content = host.querySelector("[lang]") as HTMLElement;
    expect(content.className).toContain("px-9");
    expect(content.className).not.toContain("px-3");
});

test("a trigger outside a root says which one it needs", () => {
    expect(() =>
        renderToStaticMarkup(<CollapsibleTrigger>Shipping</CollapsibleTrigger>),
    ).toThrow("CollapsibleTrigger must be inside a Collapsible.");
    expect(() =>
        renderToStaticMarkup(
            <CollapsibleContent>Two days.</CollapsibleContent>,
        ),
    ).toThrow("CollapsibleContent must be inside a Collapsible.");
});

test("the content starts where the words of its heading do", async () => {
    await stylePage();
    const { host } = mount(
        <CollapsibleModule title="Shipping" defaultOpen>
            <p>Two days.</p>
        </CollapsibleModule>,
    );
    const paddingOf = (selector: string): string =>
        getComputedStyle(host.querySelector(selector) as Element)
            .paddingInlineStart;

    expect(paddingOf("[data-slot=collapsible-content]")).toBe(
        paddingOf("button[aria-expanded]"),
    );
});
