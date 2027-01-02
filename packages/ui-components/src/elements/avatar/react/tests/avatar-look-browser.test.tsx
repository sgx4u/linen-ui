import { act, useState, type ReactElement } from "react";
import { flushSync } from "react-dom";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { draw, host, pictureUrl } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar.js";

test.each([
    ["xs", 24],
    ["sm", 32],
    ["md", 40],
    ["lg", 56],
    ["xl", 64],
] as const)(
    "at %s the Avatar is %i pixels, and its fallback covers it with a color",
    (size, pixels) => {
        draw(
            renderToStaticMarkup(
                <Avatar size={size}>
                    <AvatarFallback>Wendy Wong</AvatarFallback>
                </Avatar>,
            ),
        );
        const root = host.firstElementChild!;
        const fallback = root.firstElementChild as HTMLElement;
        const box = root.getBoundingClientRect();
        const { backgroundColor, color } = getComputedStyle(fallback);

        expect([box.width, box.height]).toEqual([pixels, pixels]);
        expect(fallback.getBoundingClientRect()).toEqual(box);
        // Two wide letters fit, so none is cut off.
        expect(fallback.scrollWidth).toBeLessThanOrEqual(pixels);
        expect(backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
        expect(color).not.toBe(backgroundColor);
    },
);

test("a picture of any proportions fills the Avatar", () => {
    const picture = draw(
        renderToStaticMarkup(
            <Avatar>
                <AvatarImage
                    src={pictureUrl(400, 100)}
                    alt="Ada"
                    {...{ "data-target": "" }}
                />
            </Avatar>,
        ),
    );

    expect([picture.offsetWidth, picture.offsetHeight]).toEqual([40, 40]);
    expect(getComputedStyle(picture).objectFit).toBe("cover");
});

test("an Avatar with a label is one image with that name, before and after the picture loads", async () => {
    const src = pictureUrl(41, 43);
    const { host: box } = mount(
        <Avatar label="Ada Lovelace">
            <AvatarImage src={src} alt="Ada Lovelace" />
            <AvatarFallback>Ada Lovelace</AvatarFallback>
        </Avatar>,
    );
    const named = page.getByRole("img", { name: "Ada Lovelace", exact: true });

    await expect.element(named.first()).toBeInTheDocument();
    const picture = box.querySelector("img")!;
    await act(async () => {
        if (picture.complete) return;
        await new Promise((resolve) => {
            picture.addEventListener("load", resolve);
        });
    });
    expect(picture.dataset["state"]).toBe("loaded");
    expect(box.querySelector("[data-slot=avatar-fallback]")).toBeNull();
    expect(box.firstElementChild?.getAttribute("role")).toBe("img");
    expect(box.firstElementChild?.getAttribute("aria-label")).toBe("Ada Lovelace");
});

test("another person in the same Avatar has another color", () => {
    /** An Avatar of this person with an icon for a fallback. */
    const of = (label: string) => (
        <Avatar label={label}>
            <AvatarFallback>
                <svg />
            </AvatarFallback>
        </Avatar>
    );
    const { host: box, redraw } = mount(of("Ada Lovelace"));
    const classes = () =>
        box.querySelector("[data-slot=avatar-fallback]")!.classList;

    expect(classes()).toContain("bg-tone-5-light");
    redraw(of("Grace Hopper"));
    expect(classes()).toContain("bg-tone-9-light");
    expect(classes()).not.toContain("bg-tone-5-light");
});

test.each(["load", "error"])(
    "a caller that takes the picture out on its %s event gets the fallback, and may put it back",
    (type) => {
        let show!: (shown: boolean) => void;
        /** An Avatar whose picture leaves as soon as it has an answer. */
        function Leaving(): ReactElement {
            const [shown, setShown] = useState(true);
            show = setShown;
            const leave = (): void => {
                flushSync(() => {
                    setShown(false);
                });
            };

            return (
                <Avatar>
                    {shown && (
                        <AvatarImage
                            src={`/never.png?${type}`}
                            alt="Ada"
                            onLoad={leave}
                            onError={leave}
                        />
                    )}
                    <AvatarFallback>Ada</AvatarFallback>
                </Avatar>
            );
        }
        const { host: box } = mount(<Leaving />);
        const picture = () => box.querySelector("img");

        act(() => {
            picture()!.dispatchEvent(new Event(type));
        });
        expect(picture()).toBeNull();
        expect(box.textContent).toBe("AD");

        act(() => {
            show(true);
        });
        expect(picture()?.dataset["state"]).toBe("loading");
    },
);

test("a callback ref hears of the picture once, not at each render, and when it goes", () => {
    const ref = vi.fn();
    /** An Avatar with its picture at `src`. */
    const at = (src: string | undefined, name: string) => (
        <Avatar>
            <AvatarImage ref={ref} src={src} alt={name} />
        </Avatar>
    );
    const { host: box, redraw } = mount(at(undefined, "Ada"));
    expect(ref).not.toHaveBeenCalled();

    redraw(at("/never.png?ref", "Ada"));
    redraw(at("/never.png?ref", "Grace"));
    expect(ref.mock.calls).toEqual([[box.querySelector("img")]]);

    act(() => {
        box.querySelector("img")!.dispatchEvent(new Event("error"));
    });
    expect(ref).toHaveBeenCalledTimes(2);
    expect(ref).toHaveBeenLastCalledWith(null);
});

test("a name in several pieces is one name", () => {
    const user = { first: "Ada", last: "Lovelace" };
    const { host: box } = mount(
        <>
            <Avatar>
                <AvatarFallback>
                    {user.first} {user.last}
                </AvatarFallback>
            </Avatar>
            <Avatar>
                <AvatarFallback>Ada Lovelace</AvatarFallback>
            </Avatar>
            <Avatar>
                <AvatarFallback>{42}</AvatarFallback>
            </Avatar>
            <Avatar>
                <AvatarFallback>
                    {user.first} <b>L</b>
                </AvatarFallback>
            </Avatar>
        </>,
    );
    const [pieces, whole, number, mixed] = [
        ...box.querySelectorAll("[data-slot=avatar-fallback]"),
    ];

    expect(pieces?.textContent).toBe("AL");
    expect(pieces?.className).toBe(whole?.className);
    expect(number?.textContent).toBe("42");
    expect(mixed?.textContent).toBe("Ada L");
});
