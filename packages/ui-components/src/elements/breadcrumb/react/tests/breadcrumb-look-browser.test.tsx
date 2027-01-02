import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { BreadcrumbModule } from "../../../../modules/breadcrumb-module/react/breadcrumb-module.js";
import { draw, host } from "../../../../tests/core/draw.js";
import { Link } from "../../../link/react/link.js";
import { Breadcrumb, BreadcrumbItem } from "../breadcrumb.js";

/** The color and the line of an element. */
function lookOf(element: Element): readonly string[] {
    const { color, textDecorationLine } = getComputedStyle(element);

    return [color, textDecorationLine];
}

/** The color a class gives. */
function colorOf(className: string): string {
    return getComputedStyle(host.querySelector(`div.${className}`)!).color;
}

test("the Links are quiet, and stand out only under the pointer", async () => {
    draw(
        renderToStaticMarkup(
            <>
                <BreadcrumbModule
                    items={[
                        { label: "Home", href: "#home" },
                        { label: "Docs", href: "#docs", current: true },
                    ]}
                >
                    <Link href="#child" label="Child" />
                </BreadcrumbModule>
                <div className="text-muted-foreground" />
                <div className="text-foreground" />
            </>,
        ),
    );
    const links = host.querySelectorAll("a");
    const [home, current, child] = [links[0]!, links[1]!, links[2]!];
    const quiet = [colorOf("text-muted-foreground"), "none"];

    expect(lookOf(home)).toEqual(quiet);
    expect(lookOf(child)).toEqual(quiet);
    expect(lookOf(current)).toEqual([colorOf("text-foreground"), "none"]);

    await userEvent.hover(home);
    expect(lookOf(home)).toEqual([colorOf("text-foreground"), "none"]);
    await userEvent.unhover(home);
});

test("a Link with a look of its own keeps it", () => {
    draw(
        renderToStaticMarkup(
            <Breadcrumb>
                <BreadcrumbItem>
                    <Link href="#a" variant="inline" label="Inline" />
                    <Link href="#b" button="primary" label="Button" />
                    <Link href="#c" className="text-danger" label="Class" />
                </BreadcrumbItem>
            </Breadcrumb>,
        ),
    );
    const [inline, button, own] = [...host.querySelectorAll("a")].map(
        ({ classList }) => classList,
    );

    expect(inline).toContain("text-secondary-dark");
    expect(inline).toContain("underline");
    expect(button).toContain("text-primary-foreground");
    expect(button).not.toContain("text-muted-foreground");
    expect(own).toContain("text-danger");
    expect(own).not.toContain("text-muted-foreground");
});

/** Draws a trail of these pages, the last one the current one. */
function trail(names: readonly string[], dir?: "rtl"): void {
    draw(
        renderToStaticMarkup(
            <BreadcrumbModule
                dir={dir}
                items={names.map((label, index) =>
                    index === names.length - 1
                        ? { label, current: true }
                        : { label, href: `#${label}` },
                )}
            />,
        ),
    );
}

/** The boxes of the elements a selector finds. */
function boxes(selector: string): readonly DOMRect[] {
    return [...host.querySelectorAll(selector)].map((one) =>
        one.getBoundingClientRect(),
    );
}

test("the crumbs are on one line with even gaps, also from right to left", () => {
    const pieces = "a, [data-slot=breadcrumb-separator], [data-slot=breadcrumb-current]";
    /** The space between each piece and the next. */
    const gaps = (dir?: "rtl"): readonly number[] => {
        trail(["Home", "Docs", "Links"], dir);
        const all = boxes(pieces);
        expect(all).toHaveLength(5);
        expect(new Set(all.map(({ top }) => Math.round(top))).size).toBe(1);

        return all
            .slice(1)
            .map((box, index) =>
                Math.round(
                    dir === "rtl"
                        ? all[index]!.left - box.right
                        : box.left - all[index]!.right,
                ),
            );
    };

    expect(gaps()).toEqual([8, 8, 8, 8]);
    expect(gaps("rtl")).toEqual([8, 8, 8, 8]);
});

test("a long trail wraps inside its box, and draws no list marks", () => {
    trail(Array.from({ length: 9 }, (_, index) => `Section ${String(index)}`));
    const list = host.querySelector("ol")!;
    const items = boxes("li");

    expect(list.scrollWidth).toBeLessThanOrEqual(host.clientWidth);
    expect(items.at(-1)!.top).toBeGreaterThan(items[0]!.top);
    expect(getComputedStyle(list).listStyleType).toBe("none");
    expect(getComputedStyle(list).paddingInlineStart).toBe("0px");
});

test("the current page is as bold and dark as words or as a Link", () => {
    trail(["Home", "Docs"]);
    const words = getComputedStyle(host.querySelector("[aria-current]")!);
    const seen = [words.color, words.fontWeight];

    draw(
        renderToStaticMarkup(
            <BreadcrumbModule
                items={[{ label: "Docs", href: "#docs", current: true }]}
            />,
        ),
    );
    const link = getComputedStyle(host.querySelector("a[aria-current]")!);

    expect(seen[1]).toBe("600");
    expect([link.color, link.fontWeight]).toEqual(seen);
});
