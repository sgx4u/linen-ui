import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { galleryDefinition } from "../../core/gallery-definition.js";
import { mount } from "../../../../tests/mount.js";
import { GalleryModule } from "../../../../modules/gallery-module/react/gallery-module.js";
import { LightboxModule } from "../../../../modules/gallery-module/react/lightbox-module.js";
import { GalleryItem, Gallery } from "../gallery.js";
import {
    LightboxClose,
    LightboxContent,
    LightboxFigure,
    LightboxHeader,
    LightboxImage,
    LightboxNext,
    LightboxPrevious,
    Lightbox,
} from "../lightbox.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

/** A picture of its own, so no test asks the network. */
const picture = (color: string) =>
    `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="${color}"><rect width="20" height="20"/></svg>`;

const pictures = [
    {
        src: picture("red"),
        thumbnail: picture("pink"),
        alt: "Garden",
        caption: "In spring",
    },
    { src: picture("blue"), alt: "Kitchen" },
    { src: picture("green"), alt: "Hall" },
];

const button = (name: string) => page.getByRole("button", { name });
const dialog = () => document.querySelector("dialog") as HTMLDialogElement;
const shown = () => dialog().querySelector("figure img")?.getAttribute("alt");

test("a picture opens large, the arrows and keys go round, and closing returns focus", async () => {
    const { host } = mount(<GalleryModule label="House" pictures={pictures} />);
    const list = page.getByRole("list", { name: "House" }).element();
    const images = list.querySelectorAll("img");
    expect(images[0]?.getAttribute("src")).toBe(picture("pink"));
    expect(images[1]?.getAttribute("src")).toBe(picture("blue"));
    expect(conformanceOf(galleryDefinition).run({ root: host })).toEqual([]);
    expect(dialog().open).toBe(false);

    const opener = button("Garden");
    await userEvent.click(opener);
    expect(dialog().open).toBe(true);
    expect(dialog().getAttribute("aria-label")).toBe("House");
    expect(dialog().textContent).toContain("1 / 3");
    expect(dialog().querySelector("figcaption")?.textContent).toBe("In spring");
    expect(dialog().querySelector("figure img")?.getAttribute("src")).toBe(
        picture("red"),
    );

    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowLeft}");
    expect(shown()).toBe("Hall");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(shown()).toBe("Kitchen");
    await userEvent.keyboard("a");
    await userEvent.click(button("Next picture"));
    expect(shown()).toBe("Hall");
    await userEvent.click(button("Previous picture"));
    expect(dialog().textContent).toContain("2 / 3");

    await userEvent.keyboard("{Escape}");
    expect(dialog().open).toBe(false);
    expect(document.activeElement).toBe(opener.element());

    await userEvent.click(button("Hall"));
    await userEvent.click(button("Close"));
    expect(dialog().open).toBe(false);
});

test("the arrow keys follow the direction of the page", async () => {
    mount(
        <div dir="rtl">
            <GalleryModule label="House" pictures={pictures} />
        </div>,
    );

    await userEvent.click(button("Garden"));
    await userEvent.keyboard("{ArrowLeft}");
    expect(shown()).toBe("Kitchen");
    await userEvent.keyboard("{ArrowRight}");
    expect(shown()).toBe("Garden");
});

test("a Lightbox shows the picture its parent holds, and asks for each move", async () => {
    const onIndexChange = vi.fn();
    const tree = (index: number | null, list = pictures) => (
        <LightboxModule
            label="House"
            pictures={list}
            index={index}
            onIndexChange={onIndexChange}
        />
    );
    const { redraw } = mount(tree(1));
    expect(shown()).toBe("Kitchen");

    await userEvent.click(button("Next picture"));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(shown()).toBe("Kitchen");

    await userEvent.click(button("Close"));
    expect(onIndexChange).toHaveBeenLastCalledWith(null);
    // The picture stays while it closes.
    redraw(tree(null));
    expect(dialog().open).toBe(false);
    expect(shown()).toBe("Kitchen");

    redraw(tree(0, pictures.slice(0, 1)));
    expect(dialog().textContent).toContain("1 / 1");
    expect(button("Next picture").query()).toBeNull();

    redraw(tree(0, []));
    expect(dialog().querySelector("figure")).toBeNull();
});

test("the Parts of a Gallery take native props, and a caller can keep it closed", async () => {
    mount(
        <Gallery label="House" pictures={pictures} id="list">
            <GalleryItem index={1} className="mine">
                Look inside
            </GalleryItem>
            <GalleryItem
                index={0}
                onClick={(event) => {
                    event.preventDefault();
                }}
            />
        </Gallery>,
    );
    expect(page.getByRole("list", { name: "House" }).element().id).toBe("list");
    await userEvent.click(button("Garden"));
    expect(dialog().open).toBe(false);

    expect(button("Look inside").element().className).toContain("mine");
    await userEvent.click(button("Look inside"));
    expect(dialog().open).toBe(true);
});

test("the Parts of a Lightbox compose by hand, and need their root", async () => {
    const onIndexChange = vi.fn();
    mount(
        <Lightbox pictures={pictures} index={0} onIndexChange={onIndexChange}>
            <LightboxContent
                aria-label="House"
                onKeyDown={(event) => {
                    if (event.shiftKey) event.preventDefault();
                }}
            >
                <LightboxImage className="mine" />
                <LightboxPrevious>Back</LightboxPrevious>
                <LightboxNext>On</LightboxNext>
                <LightboxClose>Shut</LightboxClose>
            </LightboxContent>
        </Lightbox>,
    );
    expect(dialog().querySelector("img")?.className).toContain("mine");

    await userEvent.click(button("On"));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    await userEvent.click(button("Back"));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    onIndexChange.mockClear();
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(onIndexChange).not.toHaveBeenCalled();
    await userEvent.click(button("Shut"));
    expect(onIndexChange).toHaveBeenLastCalledWith(null);

    mount(
        <Lightbox pictures={[]} index={null} onIndexChange={onIndexChange}>
            <LightboxContent aria-label="Empty">
                <LightboxImage />
            </LightboxContent>
        </Lightbox>,
    );
    expect(document.querySelector("dialog[aria-label=Empty] img")).toBeNull();

    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => mount(<GalleryItem index={0} />)).toThrow("GalleryItem must be inside a Gallery.");
    expect(() => mount(<LightboxImage />)).toThrow("LightboxImage must be inside a Lightbox.");
    spy.mockRestore();
});

test("the small pictures of a Lightbox show the one that is pressed", async () => {
    mount(<GalleryModule label="House" pictures={pictures} />);
    await userEvent.click(button("Garden"));
    const row = dialog().querySelector("[data-slot=lightbox-thumbnails]") as HTMLElement;
    const small = [...row.querySelectorAll("button")];
    const current = () =>
        small.map((one) => one.getAttribute("aria-current")).join(" ");
    expect(small.map((one) => one.getAttribute("aria-label"))).toEqual([
        "Garden",
        "Kitchen",
        "Hall",
    ]);
    expect(small[0]?.querySelector("img")?.getAttribute("src")).toBe(
        picture("pink"),
    );
    expect(current()).toBe("true false false");

    await userEvent.click(small[2] as HTMLElement);
    expect(shown()).toBe("Hall");
    expect(current()).toBe("false false true");
});

test("a press beside the picture closes a Lightbox, and one on it does not", async () => {
    mount(<GalleryModule label="House" pictures={pictures} />);
    await userEvent.click(button("Garden"));
    const figure = dialog().querySelector("figure") as HTMLElement;

    await userEvent.click(figure.querySelector("img") as HTMLElement);
    expect(dialog().open).toBe(true);
    figure.click();
    await vi.waitFor(() => {
        expect(dialog().open).toBe(false);
    });
});

test("when the last picture leaves while it is shown, the one before it shows", async () => {
    const { redraw } = mount(
        <GalleryModule label="House" pictures={pictures} />,
    );
    await userEvent.click(button("Hall"));
    redraw(<GalleryModule label="House" pictures={pictures.slice(0, 2)} />);

    expect(shown()).toBe("Kitchen");
    expect(dialog().textContent).toContain("2 / 2");
    await userEvent.click(button("Next picture"));
    expect(shown()).toBe("Garden");
});

test("a field in a Lightbox keeps the arrow keys", async () => {
    const onIndexChange = vi.fn();
    mount(
        <Lightbox pictures={pictures} index={0} onIndexChange={onIndexChange}>
            <LightboxContent aria-label="House">
                <LightboxImage />
                <input aria-label="Comment" defaultValue="Nice" />
            </LightboxContent>
        </Lightbox>,
    );
    const field = page.getByLabelText("Comment");
    await userEvent.click(field);
    await userEvent.keyboard("{End}{ArrowLeft}");

    expect(onIndexChange).not.toHaveBeenCalled();
    expect((field.element() as HTMLInputElement).selectionStart).toBe(3);
});

test("a press beside the picture closes a Lightbox whose Parts are given other slot names", () => {
    const onIndexChange = vi.fn();
    mount(
        <Lightbox pictures={pictures} index={0} onIndexChange={onIndexChange}>
            <LightboxContent aria-label="House">
                <LightboxHeader data-slot="top" id="top" />
                <LightboxFigure data-slot="middle" id="middle">
                    <LightboxImage />
                </LightboxFigure>
            </LightboxContent>
        </Lightbox>,
    );
    for (const id of ["top", "middle"]) {
        onIndexChange.mockClear();
        document.getElementById(id)?.click();
        expect(onIndexChange).toHaveBeenCalledExactlyOnceWith(null);
    }
});
