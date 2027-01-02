import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { Trace } from "../../../../elements/trace/react/trace.js";
import { TraceItemModule, TraceModule } from "../trace-module.js";

test("each line is a button, a link or words by what it has", () => {
    const { host } = mount(
        <TraceModule
            items={[
                {
                    title: "Tested",
                    defaultOpen: true,
                    items: [{ title: "Unit", description: "8s" }],
                },
                { title: "Edited", content: "page.tsx" },
                { title: "Read", href: "https://react.dev", icon: <b>i</b> },
            ]}
        />,
    );

    const slots = [...host.querySelectorAll("li")].map((item) =>
        item
            .querySelector("[data-slot=trace-trigger], [data-slot=trace-link], [data-slot=trace-line]")
            ?.getAttribute("data-slot"),
    );
    expect(slots).toEqual([
        "trace-trigger",
        "trace-line",
        "trace-trigger",
        "trace-link",
    ]);
    expect(host.querySelector("b")?.textContent).toBe("i");
    expect(host.querySelector("li li")?.textContent).toBe("Unit8s");
});

test("an item with nothing to show in it does not open", () => {
    const { host } = mount(
        <TraceModule
            items={[
                { title: "One", items: [] },
                { title: "Two", content: false },
                { title: "Three", content: "More" },
            ]}
        />,
    );

    expect(
        [...host.querySelectorAll("button")].map((line) => line.textContent),
    ).toEqual(["Three"]);
});

test("a link says that it opens a new tab, in the words of the app when it gives them", () => {
    const items = [
        { title: "Read", href: "/a" },
        {
            title: "Searched",
            defaultOpen: true,
            items: [{ title: "Found", href: "/b" }],
        },
    ];
    const { host, redraw } = mount(<TraceModule items={items} />);
    const links = (): (string | null)[] =>
        [...host.querySelectorAll("a")].map((link) => link.textContent);
    expect(links()).toEqual([
        "Read(opens in a new tab)",
        "Found(opens in a new tab)",
    ]);

    redraw(<TraceModule items={items} newTabLabel="(nouvel onglet)" />);
    expect(links()).toEqual(["Read(nouvel onglet)", "Found(nouvel onglet)"]);
});

test("a line with a page opens nothing, and one without shows its content, its items, then its children", () => {
    const { host } = mount(
        <Trace>
            <TraceItemModule title="Read" href="/a" content="Hidden" />
            <TraceItemModule
                title="Edited"
                content="First"
                items={[{ title: "Second" }]}
            >
                Third
            </TraceItemModule>
        </Trace>,
    );

    expect(host.querySelectorAll("button")).toHaveLength(1);
    expect(host.textContent).not.toContain("Hidden");
    expect(host.querySelector("[data-slot=trace-content]")?.textContent).toBe("FirstSecondThird");
});
