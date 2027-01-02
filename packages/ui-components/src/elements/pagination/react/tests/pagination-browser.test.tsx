import { act, createRef, useState, type ReactElement } from "react";
import { expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { paginationDefinition } from "../../core/pagination-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { PaginationModule } from "../../../../modules/pagination-module/react/pagination-module.js";
import { PaginationJump } from "../pagination-jump.js";
import { renderToStaticMarkup } from "react-dom/server";
import {
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
    Pagination,
} from "../pagination.js";

test("a number and the arrows go to a page, and an end has no page further on", async () => {
    const onPageChange = vi.fn();
    const { host } = mount(
        <PaginationModule
            count={3}
            defaultPage={2}
            onPageChange={onPageChange}
        />,
    );
    const next = page.getByRole("button", { name: "Next page" });

    await userEvent.click(page.getByRole("button", { name: "Page 3" }));

    expect(onPageChange).toHaveBeenLastCalledWith(3);
    expect(host.querySelector("[aria-current=page]")?.textContent).toBe("3");
    expect(next.element().matches("[disabled], [aria-disabled=true]")).toBe(
        true,
    );

    await userEvent.click(page.getByRole("button", { name: "Previous page" }));

    expect(onPageChange).toHaveBeenLastCalledWith(2);
    await userEvent.click(next);
    expect(onPageChange).toHaveBeenLastCalledWith(3);
    expect(conformanceOf(paginationDefinition).run({ root: host })).toEqual([]);
});

test("the page of the parent is the page that is shown", async () => {
    const { host } = mount(<PaginationModule count={3} page={1} />);

    await userEvent.click(page.getByRole("button", { name: "Page 2" }));

    expect(host.querySelector("[aria-current=page]")?.textContent).toBe("1");
});

test("hrefOf makes each page a link, and a long list has a gap", () => {
    mount(
        <PaginationModule
            label="Results"
            count={20}
            hrefOf={(number) => `#page-${number}`}
        />,
    );

    expect(
        page
            .getByRole("link", { name: "Page 20" })
            .element()
            .getAttribute("href"),
    ).toBe("#page-20");
    expect(page.getByRole("img", { name: "More pages" }).all()).toHaveLength(1);
});

test("Enter in the field goes to the nearest page there is", async () => {
    const onPageChange = vi.fn();
    mount(<PaginationJump count={9} page={2} onPageChange={onPageChange} />);
    const field = page.getByRole("textbox", { name: "Go to page" });

    await userEvent.fill(field, "40");
    expect(onPageChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    expect(onPageChange).toHaveBeenLastCalledWith(9);

    await userEvent.clear(field);
    await userEvent.type(field, "words");
    await userEvent.keyboard("{Enter}");
    expect((field.element() as HTMLInputElement).value).toBe("2");
    expect(onPageChange).toHaveBeenCalledOnce();
});

test("the page that is shown has the variant it is given", () => {
    mount(<PaginationModule count={3} variant="danger-light" />);
    const classesOf = (name: string): string =>
        page.getByRole("button", { name }).element().className;

    expect(classesOf("Page 1")).toContain("text-danger");
    expect(classesOf("Page 2")).not.toContain("text-danger");
});

test("the Parts compose by hand, with a class, a native Prop and a handler first", async () => {
    const order: string[] = [];
    const { host } = mount(
        <Pagination
            count={3}
            id="pages"
            onPageChange={(number) => order.push(`page ${String(number)}`)}
        >
            <PaginationContent className="justify-start">
                <PaginationItem className="a">
                    <PaginationPrevious>Back</PaginationPrevious>
                </PaginationItem>
                <PaginationItem>
                    <PaginationLink
                        page={3}
                        className="b"
                        onClick={() => {
                            order.push("pressed");
                        }}
                    >
                        Last
                    </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                    <PaginationEllipsis className="c">etc</PaginationEllipsis>
                </PaginationItem>
                <PaginationItem>
                    <PaginationNext>Next</PaginationNext>
                </PaginationItem>
            </PaginationContent>
        </Pagination>,
    );
    const last = page.getByRole("button", { name: "Last" });

    await userEvent.click(last);

    expect(order).toEqual(["pressed", "page 3"]);
    expect(last.element().getAttribute("aria-current")).toBe("page");
    expect(last.element().classList.contains("b")).toBe(true);
    expect(
        host.querySelector("nav#pages ul.justify-start li.a"),
    ).not.toBeNull();
    expect(host.querySelector("span.c")?.textContent).toBe("etc");
});

test("a Part of the row says so when it is outside a Pagination", () => {
    for (const element of [
        <PaginationLink page={1} />,
        <PaginationPrevious />,
        <PaginationNext />,
    ]) {
        expect(() => renderToStaticMarkup(element)).toThrow("must be inside a Pagination.");
    }
});

test("the field takes a class and a handler, which can stop the jump", async () => {
    const onPageChange = vi.fn();
    mount(
        <PaginationJump
            count={9}
            page={2}
            onPageChange={onPageChange}
            className="w-24"
            onKeyDown={(event) => {
                event.preventDefault();
            }}
        />,
    );
    const field = page.getByRole("textbox", { name: "Go to page" });

    await userEvent.fill(field, "4");
    await userEvent.keyboard("{Enter}");

    expect(onPageChange).not.toHaveBeenCalled();
    expect(field.element().classList.contains("w-24")).toBe(true);
});

test("href makes each page a link to its address", () => {
    mount(<PaginationModule count={3} href="#blog-{page}" />);

    expect(
        page
            .getByRole("link", { name: "Page 2" })
            .element()
            .getAttribute("href"),
    ).toBe("#blog-2");
});

test("a disabled link has no address, and says it is disabled", () => {
    const { redraw } = mount(
        <PaginationModule count={3} page={1} href="#blog-{page}" />,
    );
    const step = (name: string): Element =>
        page.getByRole("link", { name }).element();

    expect(step("Previous page").hasAttribute("href")).toBe(false);
    expect(step("Previous page").getAttribute("aria-disabled")).toBe("true");
    expect(step("Next page").getAttribute("href")).toBe("#blog-2");

    redraw(<PaginationModule count={3} page={3} href="#blog-{page}" />);
    expect(step("Previous page").getAttribute("href")).toBe("#blog-2");
    expect(step("Next page").hasAttribute("href")).toBe(false);
});

test("a PaginationModule passes a class and a native Prop to its nav", () => {
    const { host } = mount(
        <PaginationModule count={3} className="of-root" id="pages" />,
    );

    expect(host.querySelector("nav.of-root")?.id).toBe("pages");
});

test("a link that opens in another tab leaves the page where it is", () => {
    const onPageChange = vi.fn();
    mount(
        <PaginationModule
            count={3}
            href="#blog-{page}"
            onPageChange={onPageChange}
        />,
    );
    const link = page.getByRole("link", { name: "Page 2" }).element();
    link.addEventListener("click", (event) => {
        event.preventDefault();
    });
    const press = (init: MouseEventInit = {}) => {
        act(() => {
            link.dispatchEvent(
                new MouseEvent("click", {
                    bubbles: true,
                    cancelable: true,
                    ...init,
                }),
            );
        });
    };
    press({ metaKey: true });
    press({ ctrlKey: true });
    press({ shiftKey: true });
    expect(onPageChange).not.toHaveBeenCalled();

    press();
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(2);
});

test("the field goes to its page when the focus leaves it, as a phone has no Enter", async () => {
    const onPageChange = vi.fn();
    const onBlur = vi.fn();
    mount(
        <PaginationJump
            count={9}
            page={2}
            onPageChange={onPageChange}
            onBlur={onBlur}
        />,
    );
    await userEvent.fill(page.getByRole("textbox"), "4");
    await userEvent.tab();

    expect(onBlur).toHaveBeenCalledOnce();
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(4);
});

test("the field is as high as the buttons beside it", async () => {
    mount(
        <>
            <PaginationModule count={3} />
            <PaginationJump count={3} page={1} onPageChange={vi.fn()} />
        </>,
    );
    await stylePage();
    const heightOf = (role: "button" | "textbox", name: string): number =>
        page.getByRole(role, { name }).element().getBoundingClientRect().height;

    expect(heightOf("button", "Page 2")).toBe(36);
    expect(heightOf("textbox", "Go to page")).toBe(36);
});

test("the field is named by its label when it has one", () => {
    mount(
        <PaginationJump
            label="Jump to"
            count={9}
            page={2}
            onPageChange={vi.fn()}
        />,
    );

    expect(page.getByRole("textbox", { name: "Jump to" }).all()).toHaveLength(
        1,
    );
});

test("the label of a number and of an arrow is its words", () => {
    mount(
        <Pagination count={9} defaultPage={2}>
            <PaginationPrevious label="Back" />
            <PaginationLink page={1} label="First" />
            <PaginationNext label="On" />
        </Pagination>,
    );

    for (const name of ["Back", "First", "On"]) {
        expect(
            page.getByRole("button", { name, exact: true }).element()
                .textContent,
        ).toBe(name);
    }
});

test("the numbers and the dots take names in another language", () => {
    mount(
        <PaginationModule
            count={20}
            pageLabel={(number) => `Seite ${String(number)}`}
            gapLabel="Weitere Seiten"
        />,
    );

    expect(
        page.getByRole("button", { name: "Seite 20" }).element().textContent,
    ).toBe("20");
    expect(
        page.getByRole("img", { name: "Weitere Seiten" }).all(),
    ).toHaveLength(1);
});

test("the field gives its input to a ref", () => {
    const ref = createRef<HTMLInputElement>();
    mount(
        <PaginationJump count={9} page={2} onPageChange={vi.fn()} ref={ref} />,
    );

    expect(ref.current).toBe(page.getByRole("textbox").element());
    expect(ref.current?.value).toBe("2");
});

test("with fewer pages than the current one, the last page is current", async () => {
    const onPageChange = vi.fn();
    const props = { defaultPage: 10, onPageChange };
    const { host, redraw } = mount(<PaginationModule count={20} {...props} />);
    redraw(<PaginationModule count={3} {...props} />);
    expect(host.querySelector("[aria-current=page]")?.textContent).toBe("3");

    await userEvent.click(page.getByRole("button", { name: "Previous page" }));
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(2);
});

test("a page is asked for once, also when the field is left before the parent has it", async () => {
    const onPageChange = vi.fn();
    const jump = (number: number) => (
        <PaginationJump count={9} page={number} onPageChange={onPageChange} />
    );
    const { redraw } = mount(jump(2));
    const field = page.getByRole("textbox");
    const shown = () => (field.element() as HTMLInputElement).value;

    await userEvent.fill(field, "4");
    await userEvent.keyboard("{Enter}{Enter}");
    expect(shown()).toBe("4");
    await userEvent.tab();
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(4);
    // The parent has not taken it.
    expect(shown()).toBe("2");

    // It can be asked for again, and the parent takes it.
    await userEvent.fill(field, "4");
    await userEvent.keyboard("{Enter}");
    expect(onPageChange).toHaveBeenCalledTimes(2);
    redraw(jump(4));
    redraw(jump(2));
    await userEvent.fill(field, "4");
    await userEvent.keyboard("{Enter}");
    expect(onPageChange).toHaveBeenCalledTimes(3);
    redraw(jump(4));
    expect(shown()).toBe("4");
});

test("a control with words beside an icon is named by them, and one with an icon by its page", () => {
    const { host } = mount(
        <Pagination count={9} defaultPage={2}>
            <PaginationPrevious>
                <svg aria-hidden="true" />
                Zurück
            </PaginationPrevious>
            <PaginationLink page={1}>
                <b>Anfang</b>
            </PaginationLink>
            <PaginationLink page={3}>
                <b>{3}</b>
            </PaginationLink>
            <PaginationLink page={4}>
                <b>4</b>
            </PaginationLink>
            <PaginationNext>
                <span aria-hidden="true">›</span>{" "}
            </PaginationNext>
        </Pagination>,
    );

    expect(
        Array.from(host.querySelectorAll("button"), (button) =>
            button.getAttribute("aria-label"),
        ),
    ).toEqual([null, null, "Page 3", "Page 4", "Next page"]);
});

/** A row of links whose page the parent holds. */
function HeldLinks(): ReactElement {
    const [at, setAt] = useState(1);

    return (
        <PaginationModule
            count={3}
            page={at}
            onPageChange={setAt}
            href="#held-{page}"
        />
    );
}

test.each([
    ["itself", "#own-", <PaginationModule count={3} href="#own-{page}" />],
    ["its parent", "#held-", <HeldLinks />],
])(
    "an arrow follows the address it had at the press, with the page held by %s",
    async (_, address, row) => {
        onTestFinished(() => {
            history.replaceState(null, "", location.pathname + location.search);
        });
        mount(row);
        const next = page.getByRole("link", { name: "Next page" });
        const previous = page.getByRole("link", { name: "Previous page" });

        await userEvent.click(next);
        await expect.poll(() => location.hash).toBe(`${address}2`);
        await expect.element(next).toHaveAttribute("href", `${address}3`);

        // The press takes the address away, because this is the last page.
        await userEvent.click(next);
        await expect.poll(() => location.hash).toBe(`${address}3`);
        await expect.element(next).not.toHaveAttribute("href");

        await userEvent.click(previous);
        await expect.poll(() => location.hash).toBe(`${address}2`);
        await expect.element(previous).toHaveAttribute("href", `${address}1`);
    },
);

test("a page typed again is asked for again when the parent kept its own", async () => {
    const onPageChange = vi.fn();
    const onChange = vi.fn();
    mount(
        <PaginationJump
            count={9}
            page={2}
            onPageChange={onPageChange}
            onChange={onChange}
        />,
    );
    const field = page.getByRole("textbox");

    await userEvent.fill(field, "4");
    await userEvent.keyboard("{Enter}");
    await userEvent.fill(field, "");
    await userEvent.fill(field, "4");
    await userEvent.keyboard("{Enter}");

    expect(onPageChange.mock.calls).toEqual([[4], [4]]);
    expect(onChange).toHaveBeenCalledTimes(3);
});
