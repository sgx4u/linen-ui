import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { ratingDefinition } from "../../core/rating-definition.js";
import { mount } from "../../../../tests/mount.js";
import { Rating, type RatingPropsType } from "../rating.js";

const widths = (host: HTMLElement): string[] =>
    [...host.querySelectorAll<HTMLElement>("span[style]")].map(
        (fill) => fill.style.width,
    );
const star = (name: string) => page.getByRole("radio", { name });

test("a press and the arrows choose a number, and the pointer lights the stars first", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <Rating
                label="Book"
                name="stars"
                max={3}
                onValueChange={onValueChange}
            />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;

    expect(page.getByRole("radiogroup", { name: "Book" }).all()).toHaveLength(
        1,
    );
    expect(new FormData(form).has("stars")).toBe(false);
    await userEvent.hover(star("3 of 3"));
    expect(widths(host)).toEqual(["100%", "100%", "100%"]);
    await userEvent.unhover(star("3 of 3"));
    expect(widths(host)).toEqual(["0%", "0%", "0%"]);
    expect(onValueChange).not.toHaveBeenCalled();

    await userEvent.click(star("2 of 3"));
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(new FormData(form).get("stars")).toBe("2");
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(conformanceOf(ratingDefinition).run({ root: host })).toEqual([]);
});

test("the stars follow the arrows while the pointer stays where it pressed", async () => {
    const { host } = mount(<Rating label="Book" />);

    await userEvent.click(star("2 of 5"));
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");

    expect(widths(host)).toEqual(["100%", "100%", "100%", "100%", "0%"]);
});

test("the state is on the page for a style of your own", () => {
    const { host, redraw } = mount(<Rating label="Book" />);
    const status = (): string | null | undefined =>
        host.querySelector("[data-slot=rating]")?.getAttribute("data-status");

    expect(status()).toBe("none");
    redraw(<Rating label="Book" state="warn" />);
    expect(status()).toBe("warn");
});

test("halves are chosen apart, and the parent can hold the number", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <Rating label="Film" half value={1.5} onValueChange={onValueChange} />,
    );

    expect(page.getByRole("radio").all()).toHaveLength(10);
    expect(star("1.5 of 5").element().matches(":checked")).toBe(true);
    expect(widths(host)).toEqual(["100%", "50%", "0%", "0%", "0%"]);
    await userEvent.click(star("4 of 5"));
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    expect(star("1.5 of 5").element().matches(":checked")).toBe(true);
});

test("a read one is one image with the number, and a disabled one takes no choice", async () => {
    const { host, redraw } = mount(
        <Rating label="Reviews" defaultValue={4.3} readOnly />,
    );

    expect(
        page.getByRole("img", { name: "Reviews: 4.3 of 5" }).all(),
    ).toHaveLength(1);
    expect(host.querySelector("input")).toBeNull();
    expect(widths(host)[4]).toMatch(/^(29\.99|30)/);

    redraw(<Rating key="off" label="Reviews" defaultValue={1} disabled />);
    const two = star("2 of 5");
    expect(two.element().matches(":disabled")).toBe(true);
    await userEvent.hover(two, { force: true });
    expect(widths(host)[1]).toBe("0%");
});

test("with halves and nothing chosen, autoFocus goes to the first half", () => {
    mount(<Rating label="Book" half autoFocus max={3} />);

    expect(document.activeElement?.getAttribute("value")).toBe("0.5");
});

test("in a disabled fieldset the pointer lights no star", async () => {
    const { host } = mount(
        <fieldset disabled>
            <Rating label="Book" defaultValue={1} />
        </fieldset>,
    );
    await userEvent.hover(star("4 of 5"), { force: true });

    expect(widths(host)).toEqual(["100%", "0%", "0%", "0%", "0%"]);
});

test("one that is only read sends its number, and never stops the form", () => {
    const rating = (props: Partial<RatingPropsType>) => (
        <form>
            <Rating label="Book" name="stars" readOnly required {...props} />
        </form>
    );
    const { host, redraw } = mount(rating({ value: 4.5 }));
    const form = host.querySelector("form") as HTMLFormElement;
    const sent = () => new FormData(form).getAll("stars");

    expect(sent()).toEqual(["4.5"]);
    redraw(rating({ value: 3 }));
    expect(sent()).toEqual(["3"]);
    redraw(rating({ value: 3, disabled: true }));
    expect(sent()).toEqual([]);

    // With no star chosen nothing is sent, as from one to choose.
    redraw(rating({ value: 0 }));
    expect(sent()).toEqual([]);
    expect(form.checkValidity()).toBe(true);

    redraw(rating({ value: 3, name: undefined }));
    expect([...new FormData(form)]).toEqual([]);
});
