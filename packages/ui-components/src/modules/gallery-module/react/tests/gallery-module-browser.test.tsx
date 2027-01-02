import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { GalleryModule } from "../gallery-module.js";
import { LightboxModule } from "../lightbox-module.js";

/** A picture of its own, so no test asks the network. */
const picture = (color: string) =>
    `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="${color}"><rect width="20" height="20"/></svg>`;

const pictures = [
    { src: picture("red"), alt: "Garden" },
    { src: picture("blue"), alt: "Kitchen" },
    { src: picture("green"), alt: "Hall" },
];

const button = (name: string) => page.getByRole("button", { name });
const dialog = () => document.querySelector("dialog") as HTMLDialogElement;
const shown = () => dialog().querySelector("figure img")?.getAttribute("alt");

test("the layout and the names of the buttons are those that are asked for", async () => {
    mount(
        <GalleryModule
            label="House"
            layout="masonry"
            className="mine"
            pictures={pictures}
            labels={{ previous: "Back", next: "On", close: "Shut" }}
        />,
    );
    const list = page.getByRole("list", { name: "House" }).element();
    expect(list.className).toContain("columns-[12rem]");
    expect(list.className).toContain("mine");

    await userEvent.click(button("Kitchen"));
    await userEvent.click(button("On"));
    expect(shown()).toBe("Hall");
    await userEvent.click(button("Back"));
    expect(shown()).toBe("Kitchen");
    await userEvent.click(button("Shut"));
    expect(dialog().open).toBe(false);
});

test("contentProps of a LightboxModule reach its content", () => {
    mount(
        <LightboxModule
            label="House"
            pictures={pictures}
            index={0}
            onIndexChange={() => undefined}
            contentProps={{ className: "mine" }}
        />,
    );

    expect(dialog().className).toContain("mine");
});

test("the native Props go on the list", () => {
    const { host } = mount(
        <GalleryModule
            label="House"
            id="house"
            data-place="top"
            style={{ margin: 1 }}
            pictures={pictures}
        />,
    );
    const list = host.querySelector("#house") as HTMLElement;

    expect(list.localName).toBe("ul");
    expect(list.dataset["place"]).toBe("top");
    expect(list.style.margin).toBe("1px");
});

test("a Lightbox with no pictures left goes nowhere", async () => {
    const asked: (number | null)[] = [];
    mount(
        <LightboxModule
            label="House"
            pictures={[]}
            index={0}
            onIndexChange={(index) => asked.push(index)}
        />,
    );
    await userEvent.keyboard("{ArrowRight}{ArrowLeft}{Home}{End}");

    expect(asked.filter((index) => index !== null)).toEqual([]);
});
