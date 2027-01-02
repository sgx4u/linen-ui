import { act } from "react";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { CarouselModule } from "../carousel-module.js";

test("contentProps, itemProps and playProps reach their Parts", () => {
    mount(
        <CarouselModule
            label="Rooms"
            autoPlay={60000}
            contentProps={{ className: "row" }}
            itemProps={{ className: "slide" }}
            playProps={{ labels: { pause: "Stop", play: "Go" } }}
        >
            <p>One</p>
            <p>Two</p>
        </CarouselModule>,
    );

    expect(document.querySelectorAll(".row > .slide")).toHaveLength(2);
    expect(page.getByRole("button", { name: "Stop" }).all()).toHaveLength(1);
});

test("the native Props go on the region, and an input inside keeps its drag", () => {
    const { host } = mount(
        <CarouselModule
            label="Rooms"
            id="rooms"
            data-place="top"
            contentProps={{
                className: "row",
                style: { display: "flex", overflow: "auto", width: 100 },
            }}
            itemProps={{ style: { flex: "none", width: 100 } }}
        >
            <input type="range" aria-label="Size" />
            <p>Two</p>
        </CarouselModule>,
    );
    const region = host.querySelector("#rooms") as HTMLElement;
    expect(region.localName).toBe("section");
    expect(region.dataset["place"]).toBe("top");

    const row = host.querySelector(".row") as HTMLElement;
    const drag = (on: Element): number => {
        row.scrollLeft = 0;
        for (const [name, clientX] of [
            ["pointerdown", 80],
            ["pointermove", 60],
            ["pointermove", 40],
            ["pointerup", 40],
        ] as const) {
            on.dispatchEvent(
                new PointerEvent(name, {
                    bubbles: true,
                    cancelable: true,
                    pointerId: 1,
                    pointerType: "mouse",
                    clientX,
                    buttons: name === "pointerup" ? 0 : 1,
                }),
            );
        }

        return row.scrollLeft;
    };
    expect(drag(host.querySelector("input") as Element)).toBe(0);
});

test("a slide with a key stays the same one when a slide before it leaves", () => {
    const rooms = (names: readonly string[]) => (
        <CarouselModule label="Rooms">
            {names.map((name) => (
                <input key={name} aria-label={name} />
            ))}
            Words
        </CarouselModule>
    );
    const { host, redraw } = mount(rooms(["Hall", "Attic", "Cellar"]));
    const field = host.querySelector("[aria-label=Attic]") as HTMLInputElement;
    field.value = "typed";
    act(() => {
        field.focus();
    });

    redraw(rooms(["Attic", "Cellar"]));

    expect(host.querySelector("[aria-label=Attic]")).toBe(field);
    expect(document.activeElement).toBe(field);
    expect(host.querySelectorAll("[data-slot=carousel-item]")).toHaveLength(3);
});
