import { conformanceOf } from "linen-ui";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { readsFromLeft } from "../../../../tests/reads-from-left.js";
import { mount } from "../../../../tests/mount.js";
import { inlineCitationDefinition } from "../../core/inline-citation-definition.js";
import { InlineCitation } from "../inline-citation.js";
import { InlineCitationModule } from "../inline-citation-module.js";

const card = (): Element | null =>
    document.querySelector("[data-slot=inline-citation-card]");
const shown = (): boolean => card() !== null;

const sources = [
    {
        url: "https://www.react.dev/learn",
        title: "Learn React",
        description: "A guide.",
        quote: "Components are functions.",
    },
    { url: "https://example.com/b" },
    { url: "https://developer.mozilla.org/c", title: "MDN" },
];

test("the pill names the site, and the pointer or a press shows the card", async () => {
    const errors = vi.spyOn(console, "error");
    const { host } = mount(
        <>
            <p>
                <InlineCitation sources={sources.slice(0, 1)}>
                    React draws it.
                </InlineCitation>
            </p>
            <div style={{ height: 320 }} />
            <button type="button">Away</button>
        </>,
    );
    const pill = page.getByRole("button", { name: "react.dev" });
    const away = page.getByRole("button", { name: "Away" });

    await userEvent.hover(pill);
    await expect.poll(shown).toBe(true);
    await expect.element(pill).toHaveAttribute("aria-expanded", "true");
    const link = page.getByRole("link", {
        name: "Learn React (opens in a new tab)",
    });
    await expect.element(link).toHaveAttribute("target", "_blank");
    await expect.element(page.getByText("A guide.")).toBeVisible();
    await expect
        .element(page.getByText("“Components are functions.”"))
        .toBeVisible();
    expect(conformanceOf(inlineCitationDefinition).run({ root: host })).toEqual(
        [],
    );
    expect(document.querySelector("p div")).toBeNull();

    await userEvent.hover(away);
    await expect.poll(shown).toBe(false);

    (pill.element() as HTMLElement).click();
    await expect.poll(shown).toBe(true);
    await userEvent.click(away);
    await expect.poll(shown).toBe(false);
    // No warning of markup that a paragraph may not hold.
    expect(errors.mock.calls.join()).not.toContain("descendant");
});

test("keyboard focus shows it, and its buttons go round the sources", async () => {
    mount(
        <>
            <InlineCitation sources={sources} />
            <button type="button">Away</button>
        </>,
    );
    const pill = page.getByRole("button", { name: /^react\.dev ?\+2$/ });

    await userEvent.tab();
    await expect.element(pill).toHaveFocus();
    await expect.poll(shown).toBe(true);
    // With keyboard focus on it, the pointer that leaves does not close it.
    await userEvent.hover(pill);
    await userEvent.hover(page.getByRole("button", { name: "Away" }));
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(shown()).toBe(true);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect.element(page.getByText("3 / 3")).toBeVisible();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect.element(page.getByText("1 / 3")).toBeVisible();
    await userEvent.keyboard("{Enter}");
    // A source with no title is named by its site.
    await expect
        .element(page.getByRole("link", { name: /^example\.com \(/ }))
        .toBeVisible();

    // Focus comes back to the pill, and the card stays shut.
    await userEvent.keyboard("{Escape}");
    await expect.poll(shown).toBe(false);
    await expect.element(pill).toHaveFocus();

    await userEvent.tab();
    await expect.poll(shown).toBe(false);
    await expect
        .element(page.getByRole("button", { name: "Away" }))
        .toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.poll(shown).toBe(true);
    await userEvent.tab({ shift: true });
    await expect.poll(shown).toBe(false);
});

test("words of your own on the pill take the place of the site", async () => {
    mount(<InlineCitation sources={sources} label="Sources" />);

    await expect
        .element(page.getByRole("button", { name: "Sources", exact: true }))
        .toBeVisible();
});

test("blank words on the pill leave it the name of the site", () => {
    const { host } = mount(<InlineCitation sources={sources} label=" " />);

    expect(host.querySelector("button")?.textContent).toBe("react.dev+2");
});

test.each(["notes.md", "mailto:hi@example.com", "doi:10.1000/182"])(
    "a source without a site, such as %s, shows its address",
    (url) => {
        const { host } = mount(<InlineCitation sources={[{ url }]} />);

        expect(host.querySelector("button")?.textContent).toBe(url);
    },
);

test("an empty title in a list leaves that source to the name of its site", async () => {
    mount(
        <InlineCitationModule
            text="React draws it."
            sources={["https://example.com/a", "https://example.com/b"]}
            titles={["", "B"]}
        />,
    );
    const link = (name: string) =>
        page.getByRole("link", { name: `${name} (opens in a new tab)` });

    await userEvent.click(page.getByRole("button", { name: /^example/u }));
    await expect.element(link("example.com")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Next source" }));
    await expect.element(link("B")).toBeVisible();
});

test("with no source it is only the words", () => {
    const { host } = mount(
        <InlineCitation sources={[]}>React draws it.</InlineCitation>,
    );

    expect(host.textContent).toBe("React draws it.");
    expect(host.querySelector("button")).toBeNull();
});

test("an empty description and an empty quote are left out", async () => {
    mount(
        <InlineCitation
            sources={[
                { url: "https://example.com", description: "", quote: "" },
            ]}
        />,
    );
    await userEvent.click(page.getByRole("button", { name: "example.com" }));

    await expect
        .poll(() => card()?.textContent)
        .toBe("example.comexample.com (opens in a new tab)");
    // The line of the site and the link.
    expect(card()?.childElementCount).toBe(2);
});

test("in a page read right to left an address starts with its slash", async () => {
    const { host } = mount(
        <div dir="rtl">
            <InlineCitation sources={[{ url: "/docs" }]} />
        </div>,
    );
    expect(readsFromLeft(host, "/docs")).toBe(true);

    await userEvent.click(page.getByRole("button"));
    await expect.poll(shown).toBe(true);
    const link = card()?.querySelector("a") as HTMLElement;
    expect(readsFromLeft(link, "/docs")).toBe(true);
    expect(readsFromLeft(card() as HTMLElement, "/docs")).toBe(true);
});
