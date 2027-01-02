import { act } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { accordionDefinition } from "../../core/accordion-definition.js";
import { buttonVariantClasses } from "../../../button/core/button-definition.js";
import { mount } from "../../../../tests/mount.js";
import { AccordionItemModule } from "../../../../modules/accordion-module/react/accordion-item-module.js";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "../accordion.js";

const titlesOf = (host: HTMLElement): HTMLElement[] => [
    ...host.querySelectorAll<HTMLElement>("button[aria-expanded]"),
];
const openOf = (host: HTMLElement): boolean[] =>
    titlesOf(host).map(
        (title) => title.getAttribute("aria-expanded") === "true",
    );

/** Presses each title, also a disabled one, which a pointer cannot reach. */
function pressAll(host: HTMLElement): void {
    for (const title of titlesOf(host)) {
        act(() => {
            title.click();
        });
    }
}

const sections = [
    <AccordionItemModule key="a" value="a" title="Shipping">
        <input aria-label="Note" />
    </AccordionItemModule>,
    <AccordionItemModule key="b" value="b" title="Returns">
        A month.
    </AccordionItemModule>,
    <AccordionItemModule key="c" value="c" title="Closed" disabled>
        No.
    </AccordionItemModule>,
    <AccordionItemModule key="d" value="d" title="Payment">
        Card.
    </AccordionItemModule>,
];

test("without multiple, opening one section closes the other, and a press on an open one closes it", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <Accordion defaultValue={["a"]} onValueChange={onValueChange}>
            {sections}
        </Accordion>,
    );

    await userEvent.click(page.getByText("Returns"));
    expect(openOf(host)).toEqual([false, true, false, false]);
    expect(onValueChange).toHaveBeenLastCalledWith(["b"]);

    await userEvent.click(page.getByText("Returns"));
    expect(openOf(host)).toEqual([false, false, false, false]);
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(host.querySelectorAll("h3 > button")).toHaveLength(4);
    expect(conformanceOf(accordionDefinition).run({ root: host })).toEqual([]);
});

test("with multiple several stay open, and a parent decides what is open", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <Accordion
            multiple
            headingLevel={4}
            value={["a"]}
            onValueChange={onValueChange}
        >
            {sections}
        </Accordion>,
    );

    await userEvent.click(page.getByText("Returns"));

    expect(onValueChange).toHaveBeenLastCalledWith(["a", "b"]);
    expect(openOf(host)).toEqual([true, false, false, false]);
    expect(host.querySelectorAll("h4 > button")).toHaveLength(4);
});

test("arrows, Home and End move between the titles and skip a disabled one", async () => {
    const { host } = mount(
        <Accordion defaultValue={["a"]}>{sections}</Accordion>,
    );
    const titles = titlesOf(host);
    const focused = (): number =>
        titles.indexOf(document.activeElement as HTMLElement);

    titles[0]?.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(focused()).toBe(1);
    await userEvent.keyboard("{ArrowDown}");
    expect(focused()).toBe(3);
    await userEvent.keyboard("{Home}");
    expect(focused()).toBe(0);
    await userEvent.keyboard("{End}");
    expect(focused()).toBe(3);
    await userEvent.keyboard("{ArrowUp}");
    expect(focused()).toBe(1);

    const note = page.getByRole("textbox", { name: "Note" });
    await userEvent.click(note);
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(note.element());
});

test("a disabled Accordion opens nothing", () => {
    const { host } = mount(<Accordion disabled>{sections}</Accordion>);

    pressAll(host);

    expect(openOf(host)).toEqual([false, false, false, false]);
});

test("a disabled section stays closed while the others open", () => {
    const { host } = mount(<Accordion multiple>{sections}</Accordion>);

    pressAll(host);

    expect(openOf(host)).toEqual([true, true, false, true]);
    expect(titlesOf(host).map((title) => title.ariaDisabled)).toEqual([
        null,
        null,
        "true",
        null,
    ]);
});

test("the search of the browser opens the section it finds words in", () => {
    const { host } = mount(<Accordion>{sections}</Accordion>);
    const box = document.getElementById(
        titlesOf(host)[1]?.getAttribute("aria-controls") as string,
    );
    expect(box?.getAttribute("hidden")).toBe("until-found");

    act(() => {
        box?.dispatchEvent(new Event("beforematch"));
    });

    expect(openOf(host)).toEqual([false, true, false, false]);
    expect(box?.hasAttribute("hidden")).toBe(false);
});

test("the titles have the colors of the Accordion, and a title can have its own", () => {
    const { host } = mount(
        <Accordion triggerVariant="primary-light">
            <AccordionItem>
                <AccordionTrigger>One</AccordionTrigger>
            </AccordionItem>
            <AccordionItem>
                <AccordionTrigger variant="danger" hideArrow>
                    Two
                </AccordionTrigger>
            </AccordionItem>
        </Accordion>,
    );
    const [first, second] = titlesOf(host);

    for (const name of buttonVariantClasses["primary-light"].split(" "))
        expect(first?.classList).toContain(name);
    for (const name of buttonVariantClasses.danger.split(" "))
        expect(second?.classList).toContain(name);
    expect(first?.querySelector("svg")).not.toBeNull();
    expect(second?.querySelector("svg")).toBeNull();
});

test("a key handler of the app runs too", async () => {
    const onKeyDown = vi.fn();
    const { host } = mount(
        <Accordion onKeyDown={onKeyDown}>{sections}</Accordion>,
    );

    titlesOf(host)[0]?.focus();
    await userEvent.keyboard("{ArrowDown}");

    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(titlesOf(host)[1]);
});

test("a section outside an Accordion is an error", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() =>
        mount(<AccordionItemModule value="a" title="Alone" />),
    ).toThrow("AccordionItem must be inside an Accordion.");
    expect(() => mount(<AccordionTrigger>Alone</AccordionTrigger>)).toThrow("AccordionTrigger must be inside an Accordion.");

    error.mockRestore();
});

test("a section made of Parts opens by its value and keeps the look of the Accordion", async () => {
    const { host } = mount(
        <Accordion defaultValue={["a"]} headingLevel={2} data-kind="faq">
            <AccordionItem value="a">
                <AccordionTrigger>Shipping</AccordionTrigger>
                <AccordionContent className="p-9">Two days.</AccordionContent>
            </AccordionItem>
            <AccordionItem>
                <AccordionTrigger variant="primary">Returns</AccordionTrigger>
                <AccordionContent>A month.</AccordionContent>
            </AccordionItem>
        </Accordion>,
    );
    expect(openOf(host)).toEqual([true, false]);
    expect(host.querySelectorAll("h2 > button")).toHaveLength(2);

    await userEvent.click(page.getByText("Returns"));

    expect(openOf(host)).toEqual([false, true]);
    expect(host.querySelector("[data-kind=faq] .p-9")).not.toBeNull();
});

test("the arrows leave the titles of an Accordion inside a section alone", async () => {
    const { host } = mount(
        <Accordion defaultValue={["outer"]}>
            <AccordionItemModule value="outer" title="Outer">
                <Accordion>{sections}</Accordion>
            </AccordionItemModule>
            <AccordionItemModule value="last" title="Last" />
        </Accordion>,
    );
    const titles = titlesOf(host);

    titles[0]?.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Last");

    titles[1]?.focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement?.textContent).toBe("Payment");
});

test("the arrows work when an app passes its own data-slot", async () => {
    const { host } = mount(
        <Accordion data-slot="faq">
            <AccordionItem>
                <AccordionTrigger data-slot="question">One</AccordionTrigger>
            </AccordionItem>
            <AccordionItem>
                <AccordionTrigger data-slot="question">Two</AccordionTrigger>
            </AccordionItem>
        </Accordion>,
    );
    const titles = titlesOf(host);

    titles[0]?.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(titles[1]);
});
