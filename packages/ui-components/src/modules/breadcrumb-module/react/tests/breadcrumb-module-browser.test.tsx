import { act } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { BreadcrumbModule } from "../breadcrumb-module.js";

test("a child with a key stays the same one when a crumb before it leaves", () => {
    const trail = (names: readonly string[], items: readonly string[]) => (
        <BreadcrumbModule
            items={items.map((label) => ({ label, href: `/${label}` }))}
        >
            {names.map((name) => (
                <input key={name} aria-label={name} />
            ))}
        </BreadcrumbModule>
    );
    const { host, redraw } = mount(trail(["Docs", "Chart", "Props"], ["Home"]));
    const field = host.querySelector("[aria-label=Props]") as HTMLInputElement;
    act(() => {
        field.focus();
    });

    redraw(trail(["Chart", "Props"], ["Home"]));
    redraw(trail(["Chart", "Props"], []));

    expect(host.querySelectorAll("input")).toHaveLength(2);
    expect(host.querySelector("[aria-label=Props]")).toBe(field);
    expect(document.activeElement).toBe(field);
});

test("each crumb has a key of its own, whatever keys the children have", () => {
    const report = vi.spyOn(console, "error").mockImplementation(() => {});
    const { host } = mount(
        <BreadcrumbModule
            items={[
                { label: "Home", href: "/" },
                { label: "Docs", href: "/" },
                { label: "Chart", current: true },
            ]}
        >
            <i key={0}>Zero</i>
            <i key={1}>One</i>
            Words
        </BreadcrumbModule>,
    );

    expect(host.querySelectorAll("[data-slot=breadcrumb-item]")).toHaveLength(
        6,
    );
    expect(report).not.toHaveBeenCalled();
    report.mockRestore();
});
