import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { Sparkline } from "../sparkline.js";

test("is one image with a name, and marks the numbers asked for", async () => {
    const { host } = mount(
        <Sparkline
            label="Edits this week"
            values={[4, 9, 2, 6]}
            showLast
            showHigh
            showLow
        />,
    );

    await expect
        .element(page.getByRole("img", { name: "Edits this week" }))
        .toBeInTheDocument();
    expect(host.querySelectorAll("[data-slot=sparkline-mark]")).toHaveLength(3);
});

test("bars with a mark leave the others faint", () => {
    const { host } = mount(
        <Sparkline label="Edits" kind="bar" values={[1, 2]} showLast />,
    );

    expect(
        Array.from(host.querySelectorAll("rect"), (bar) =>
            bar.getAttribute("opacity"),
        ),
    ).toEqual(["0.5", "1"]);
});

test("draws a dashed line when there is nothing", () => {
    const { host } = mount(<Sparkline label="Edits" values={[]} />);

    expect(
        host.querySelector("path")?.getAttribute("stroke-dasharray"),
    ).toBeTruthy();
});
