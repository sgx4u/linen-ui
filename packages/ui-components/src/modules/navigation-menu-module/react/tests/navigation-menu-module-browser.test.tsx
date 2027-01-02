import { expect, onTestFinished, test, vi } from "vitest";
import { page } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { NavigationMenuModule } from "../navigation-menu-module.js";

test("a mega menu comes from data: groups, then content, then the footer", async () => {
    mount(
        <NavigationMenuModule
            defaultValue="library"
            items={[
                {
                    value: "library",
                    label: "Library",
                    width: "menu",
                    groups: [
                        {
                            title: "Forms",
                            links: [
                                {
                                    label: "Input",
                                    href: "#input",
                                    description: "A line of text",
                                    icon: "#",
                                    active: true,
                                },
                                { label: "Select", href: "#select" },
                            ],
                        },
                    ],
                    content: "A card",
                    footer: "See them all",
                },
                { label: "Docs", href: "#docs" },
            ]}
        />,
    );

    await stylePage();
    const forms = page.getByRole("list", { name: "Forms" });
    expect(forms.getByRole("link").elements()).toHaveLength(2);
    expect(
        forms
            .getByRole("link", { name: "Input A line of text", exact: true })
            .element()
            .getAttribute("aria-current"),
    ).toBe("page");
    expect(
        document.querySelector("[data-slot=navigation-menu-content]")
            ?.textContent,
    ).toMatch(/Select.*A card.*See them all/);
});

test("entries, groups and links with one name go away with their data", () => {
    const link = (label: string) => ({ label, href: "#" });
    const view = (names: readonly string[]) => (
        <NavigationMenuModule
            items={[
                ...names.map((label) => link(label)),
                {
                    label: "More",
                    groups: names.map((title) => ({
                        title,
                        links: names.map((label) => link(label)),
                    })),
                },
            ]}
        />
    );
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    onTestFinished(() => {
        spy.mockRestore();
    });
    const { host, redraw } = mount(view(["Web", "Web"]));
    redraw(view(["Shop"]));

    expect(host.textContent).toBe("ShopMoreShopShop");
    expect(spy).not.toHaveBeenCalled();
});
