import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { TourModule } from "../tour-module.js";

test("each <part>Props reaches its Part", async () => {
    mount(
        <>
            <button id="search" type="button">
                Find
            </button>
            <TourModule
                defaultOpen
                defaultStep={1}
                steps={[
                    { target: "#search", title: "Search" },
                    { target: "#search", title: "Again" },
                    { target: "#search", title: "Last" },
                ]}
                contentProps={{ id: "card" }}
                skipProps={{ id: "skip" }}
                previousProps={{ id: "previous" }}
                nextProps={{ id: "next" }}
            />
        </>,
    );

    await expect.poll(() => document.querySelector("#card")).not.toBeNull();
    for (const id of ["skip", "previous", "next"]) {
        expect(document.querySelector(`#card #${id}`)).not.toBeNull();
    }
});

test("stops from words render on a server, and one with no part to point at is shown", async () => {
    const stops = <TourModule titles={["One", "Two"]} anchors={["search"]} />;
    vi.stubGlobal("CSS", undefined);
    expect(renderToString(stops)).toContain("Start tour");
    vi.unstubAllGlobals();

    mount(
        <>
            <p id="search">Find</p>
            {stops}
            <TourModule />
        </>,
    );
    await userEvent.click(page.getByRole("button", { name: "Start tour" }));
    await userEvent.click(page.getByRole("button", { name: "Next" }));

    await expect
        .element(page.getByRole("dialog", { name: "Two" }))
        .toBeInTheDocument();
});
