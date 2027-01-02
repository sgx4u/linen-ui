import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import {
    radioCardClassName,
    radioGroupDefinition,
} from "../../core/radio-group-definition.js";
import { draw } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { RadioGroup, RadioGroupCard, RadioGroupItem } from "../radio-group.js";

test("the group holds one choice, moved by a press on words and by the arrows", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <RadioGroup
                label="Plan"
                name="plan"
                required
                defaultValue="free"
                onValueChange={onValueChange}
            >
                <RadioGroupItem value="free" size="sm">
                    Free
                </RadioGroupItem>
                <RadioGroupItem value="pro">Pro</RadioGroupItem>
                <RadioGroupItem value="max" disabled>
                    Max
                </RadioGroupItem>
                <RadioGroupCard value="team">Team</RadioGroupCard>
            </RadioGroup>
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    const group = page.getByRole("radiogroup", { name: "Plan" }).element();
    const free = page.getByRole("radio", { name: "Free" }).element();

    expect(group.getAttribute("aria-orientation")).toBe("vertical");
    expect(free.matches(":checked:required")).toBe(true);
    await userEvent.tab();
    expect(document.activeElement).toBe(free);
    await userEvent.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("pro");
    expect(new FormData(form).get("plan")).toBe("pro");
    await userEvent.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("team");

    await userEvent.click(page.getByText("Free"));
    expect(new FormData(form).get("plan")).toBe("free");
    await userEvent.click(page.getByText("Team"));
    expect(new FormData(form).get("plan")).toBe("team");
    expect(
        page.getByRole("radio", { name: "Max" }).element().matches(":disabled"),
    ).toBe(true);
    expect(conformanceOf(radioGroupDefinition).run({ root: host })).toEqual([]);
});

test("a controlled group keeps the choice of its parent, and a disabled one takes none", async () => {
    const onValueChange = vi.fn();
    const { redraw } = mount(
        <RadioGroup
            label="Side"
            orientation="horizontal"
            value="left"
            onValueChange={onValueChange}
        >
            <RadioGroupItem value="left">Left</RadioGroupItem>
            <RadioGroupItem value="right">Right</RadioGroupItem>
        </RadioGroup>,
    );
    const left = page.getByRole("radio", { name: "Left" });
    const right = page.getByRole("radio", { name: "Right" });

    await userEvent.click(right);

    expect(onValueChange).toHaveBeenLastCalledWith("right");
    expect(left.element().matches(":checked")).toBe(true);
    // Without a name the buttons still share one.
    expect(left.element().getAttribute("name")).toBe(
        right.element().getAttribute("name"),
    );

    redraw(
        <RadioGroup label="Side" disabled>
            <RadioGroupCard value="left">Left</RadioGroupCard>
            <RadioGroupItem value="right">Right</RadioGroupItem>
        </RadioGroup>,
    );
    expect(left.element().matches(":disabled")).toBe(true);
    expect(right.element().matches(":disabled")).toBe(true);
});

test("a choice outside a group says so", () => {
    expect(() => mount(<RadioGroupItem value="a">A</RadioGroupItem>)).toThrow("A choice must be inside a RadioGroup.");
});

test("the variant card draws each choice as a card that is pressed", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <RadioGroup
            label="Plan"
            variant="card"
            size="lg"
            options={["Free", "Pro"]}
            onValueChange={onValueChange}
        />,
    );

    expect(host.querySelector("label")?.className).toBe(
        radioCardClassName("lg", "none"),
    );
    await userEvent.click(page.getByText("Pro"));
    expect(onValueChange).toHaveBeenLastCalledWith("Pro");
});

test("the group and its choices take native props and a className", () => {
    const { host } = mount(
        <RadioGroup label="Side" id="side" className="gap-9">
            <RadioGroupItem value="a" className="text-xl" title="First">
                A
            </RadioGroupItem>
            <RadioGroupCard value="b" className="p-9" lang="en">
                B
            </RadioGroupCard>
        </RadioGroup>,
    );
    const [item, card] = [...host.querySelectorAll("label")];

    expect(host.querySelector("#side")?.className).toContain("gap-9");
    expect([item?.title, item?.className]).toEqual([
        "First",
        expect.stringContaining("text-xl"),
    ]);
    expect([card?.lang, card?.className]).toEqual([
        "en",
        expect.stringContaining("p-9"),
    ]);
});

test("a chosen control in the words of a card does not make the card look chosen", async () => {
    const { host } = mount(
        <RadioGroup label="Plan" defaultValue="pro">
            <RadioGroupCard value="free">
                Free <input type="checkbox" defaultChecked />
            </RadioGroupCard>
            <RadioGroupCard value="pro">Pro</RadioGroupCard>
            <RadioGroupCard value="max">Max</RadioGroupCard>
            <i className="border-primary" />
        </RadioGroup>,
    );
    await stylePage();
    for (const card of host.querySelectorAll("label")) {
        card.style.transition = "none";
    }
    const [free, pro, max] = [...host.querySelectorAll("label")].map(
        (card) => getComputedStyle(card).borderColor,
    );

    expect(free).toBe(max);
    expect(pro).toBe(
        getComputedStyle(host.querySelector("i") as Element).borderColor,
    );
    expect(max).not.toBe(pro);
});

test("the round button of a card stays hidden when the card is disabled", () => {
    const { host } = mount(
        <RadioGroup label="Side" variant="card" options={["Left"]} disabled />,
    );
    const classes = host.querySelector("input")?.className.split(" ");

    expect(classes).toEqual(
        expect.arrayContaining(["opacity-0", "disabled:opacity-0"]),
    );
    expect(classes).not.toContain("disabled:opacity-50");
});

test("cards below each other are as wide as the widest, and no wider", () => {
    const options = ["No", "A longer choice"];
    /** The widths of the choices of a group. */
    const widths = (orientation: "vertical" | "horizontal") => {
        draw(
            renderToStaticMarkup(
                <RadioGroup
                    label="Side"
                    variant="card"
                    options={options}
                    orientation={orientation}
                />,
            ),
        );

        return [
            ...document.querySelectorAll<HTMLElement>("[role=radiogroup] label"),
        ].map((card) => card.offsetWidth);
    };
    const [short, long] = widths("horizontal");
    expect(short).toBeLessThan(long as number);
    expect(widths("vertical")).toEqual([long, long]);
});

test("autoFocus goes to the choice that is on, or to the first that can be pressed", () => {
    const { redraw } = mount(
        <RadioGroup
            key="on"
            label="Size"
            autoFocus
            defaultValue="Large"
            options={["Small", "Large"]}
        />,
    );
    const focused = () => (document.activeElement as HTMLInputElement).value;
    expect(focused()).toBe("Large");

    redraw(
        <RadioGroup key="none" label="Size" autoFocus>
            <RadioGroupItem value="Small" disabled>
                Small
            </RadioGroupItem>
            <RadioGroupItem value="Large">Large</RadioGroupItem>
            <RadioGroupItem value="Huge">Huge</RadioGroupItem>
        </RadioGroup>,
    );
    expect(focused()).toBe("Large");
});

test("autoFocus goes to the choice that is on, not to a chosen control in the words of another", () => {
    mount(
        <RadioGroup label="Plan" autoFocus defaultValue="pro">
            <RadioGroupCard value="free">
                Free <input type="checkbox" defaultChecked />
            </RadioGroupCard>
            <RadioGroupCard value="pro">Pro</RadioGroupCard>
        </RadioGroup>,
    );

    expect((document.activeElement as HTMLInputElement).value).toBe("pro");
});

test("autoFocus skips a control in the words of a choice that cannot be pressed", () => {
    mount(
        <RadioGroup label="Plan" autoFocus>
            <RadioGroupItem value="free" disabled>
                Free <input aria-label="Code" />
            </RadioGroupItem>
            <RadioGroupItem value="pro">Pro</RadioGroupItem>
        </RadioGroup>,
    );

    expect((document.activeElement as HTMLInputElement).value).toBe("pro");
});

test.each([RadioGroupCard, RadioGroupItem])(
    "a disabled button in a choice does not make it look disabled, but its own state does: %o",
    async (Choice) => {
        const { host } = mount(
            <RadioGroup label="Theme">
                <Choice value="light">
                    <button type="button" disabled>
                        Save
                    </button>
                </Choice>
                <Choice value="dark" disabled>
                    Dark
                </Choice>
            </RadioGroup>,
        );
        await stylePage();
        const [light, dark] = [...host.querySelectorAll("label")].map((one) =>
            getComputedStyle(one),
        );

        expect(light?.cursor).toBe("pointer");
        expect(light?.opacity).toBe("1");
        expect(dark?.cursor).toBe("not-allowed");
        expect(dark?.opacity).toBe(Choice === RadioGroupCard ? "0.5" : "1");
    },
);
