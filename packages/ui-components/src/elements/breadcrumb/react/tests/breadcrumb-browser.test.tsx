import { createRef } from "react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { mount } from "../../../../tests/mount.js";
import { Link } from "../../../link/react/link.js";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "../../../popover/react/popover.js";
import { breadcrumbDefinition } from "../../core/breadcrumb-definition.js";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbSeparator,
} from "../breadcrumb.js";

test("the pages between can be in a Popover, whose Links are quiet too", async () => {
    const { host } = mount(
        <Breadcrumb>
            <BreadcrumbItem>
                <Link href="#home">Home</Link>
            </BreadcrumbItem>
            <BreadcrumbItem>
                <BreadcrumbSeparator />
                <Popover>
                    <PopoverTrigger aria-label="Show more pages" />
                    <PopoverContent aria-label="More pages">
                        <Link href="#guides">Guides</Link>
                        <Link href="#forms">Forms</Link>
                    </PopoverContent>
                </Popover>
            </BreadcrumbItem>
            <BreadcrumbItem>
                <BreadcrumbSeparator />
                <Link href="#login" active>
                    Login
                </Link>
            </BreadcrumbItem>
        </Breadcrumb>,
    );
    const button = page.getByRole("button", { name: "Show more pages" });
    expect(conformanceOf(breadcrumbDefinition).run({ root: host })).toEqual([]);
    expect(host.querySelectorAll("li")).toHaveLength(3);
    expect(document.querySelector("[href='#guides']")).toBeNull();

    await userEvent.click(button);
    const guides = page.getByRole("link", { name: "Guides" });
    const forms = page.getByRole("link", { name: "Forms" });
    await expect.element(guides).toHaveFocus();
    expect(guides.element().classList).toContain("text-muted-foreground");
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(forms).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await expect.element(button).toHaveFocus();
    await expect
        .poll(() => document.querySelector("[href='#guides']"))
        .toBeNull();
});

test("your name, attributes and refs reach the elements", () => {
    const nav = createRef<HTMLElement>();
    const item = createRef<HTMLLIElement>();
    const separator = createRef<HTMLSpanElement>();
    const { host } = mount(
        <Breadcrumb ref={nav} aria-label="Trail" id="trail" className="gap-1">
            <BreadcrumbItem ref={item} title="crumb" className="gap-1">
                <BreadcrumbSeparator ref={separator} className="text-primary" />
            </BreadcrumbItem>
        </Breadcrumb>,
    );

    expect(nav.current).toBe(host.querySelector("nav"));
    expect(nav.current?.getAttribute("aria-label")).toBe("Trail");
    expect(nav.current?.id).toBe("trail");
    // The classes go on the list, and win over its own.
    expect(host.querySelector("ol")?.classList).toContain("gap-1");
    expect(host.querySelector("ol")?.classList).not.toContain("gap-2");
    expect(item.current?.title).toBe("crumb");
    expect(item.current?.classList).not.toContain("gap-2");
    expect(separator.current?.textContent).toBe("/");
    expect(separator.current?.getAttribute("aria-hidden")).toBe("true");
});
