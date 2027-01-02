import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { PaginationModule } from "../pagination-module.js";

test("the Props for the Parts reach the row and both arrows", () => {
    const { host } = mount(
        <PaginationModule
            count={3}
            contentProps={{ id: "row" }}
            previousProps={{ title: "Back" }}
            nextProps={{ title: "On" }}
        />,
    );
    const titleOf = (name: string): string =>
        (page.getByRole("button", { name }).element() as HTMLElement).title;

    expect(host.querySelector("ul#row")).not.toBeNull();
    expect([titleOf("Previous page"), titleOf("Next page")]).toEqual([
        "Back",
        "On",
    ]);
});
