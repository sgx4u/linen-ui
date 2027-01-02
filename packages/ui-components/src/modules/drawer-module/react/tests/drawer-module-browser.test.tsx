import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { DrawerModule } from "../drawer-module.js";

test("each <part>Props reaches its Part", async () => {
    mount(
        <DrawerModule
            title="Filters"
            description="Narrow the list"
            footer="Apply"
            defaultOpen
            triggerProps={{ id: "trigger" }}
            contentProps={{ id: "content" }}
            titleProps={{ className: "title" }}
            descriptionProps={{ className: "about" }}
            closeProps={{ "aria-label": "Shut" }}
        >
            Words
        </DrawerModule>,
    );

    expect(document.querySelector("#trigger")?.textContent).toBe("Open");
    expect(document.querySelector("dialog")?.id).toBe("content");
    expect(document.querySelector("h2.title")?.textContent).toBe("Filters");
    expect(document.querySelector("p.about")?.textContent).toBe("Narrow the list");
    expect(document.querySelector("[data-slot=drawer-body]")?.textContent).toBe("Words");
    expect(
        document.querySelector("[data-slot=drawer-footer]")?.textContent,
    ).toBe("Apply");
    await expect
        .element(page.getByRole("button", { name: "Shut" }))
        .toBeInTheDocument();
});

test("with no description or footer, neither is drawn", () => {
    mount(<DrawerModule title="Filters" triggerLabel="Filter" defaultOpen />);

    expect(document.querySelector("p")).toBeNull();
    expect(document.querySelector("[data-slot=drawer-footer]")).toBeNull();
    expect(document.querySelector("button")?.textContent).toBe("Filter");
});
