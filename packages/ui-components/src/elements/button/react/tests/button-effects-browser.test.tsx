import { createRef } from "react";
import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { Button } from "../button.js";

test.each([false, true])(
    "a press sends a ripple (asChild: %s)",
    async (asChild) => {
        const ref = createRef<HTMLElement>();
        const { host } = mount(
            <Button effects={["ripple"]} asChild={asChild} ref={ref}>
                {asChild ? <a href="#tea">Tea</a> : "Tea"}
            </Button>,
        );
        const button = host.firstElementChild as HTMLElement;
        expect(ref.current).toBe(button);

        await expect
            .poll(() => {
                button.dispatchEvent(new PointerEvent("pointerdown"));

                return button.childElementCount;
            })
            .toBeGreaterThan(0);
        expect(button.textContent).toBe("Tea");
    },
);

test("without the name a press draws nothing", () => {
    const { host } = mount(<Button>Tea</Button>);
    const button = host.firstElementChild as HTMLElement;
    button.dispatchEvent(new PointerEvent("pointerdown"));

    expect(button.childElementCount).toBe(0);
});

test.each([
    ["shine", "pointerenter"],
    ["glow", "pointermove"],
    ["confetti", "pointerdown"],
] as const)("%s draws over the button", async (name, type) => {
    const { host } = mount(<Button effects={[name]}>Tea</Button>);
    const button = host.firstElementChild as HTMLElement;

    await expect
        .poll(() => {
            button.dispatchEvent(new PointerEvent(type));

            return button.childElementCount;
        })
        .toBeGreaterThan(0);
    expect(button.textContent).toBe("Tea");
});

test("a press can have more than one effect", async () => {
    const { host } = mount(<Button effects={["squish", "ripple"]}>Tea</Button>);
    const button = host.firstElementChild as HTMLElement;

    await expect
        .poll(() => {
            button.dispatchEvent(new PointerEvent("pointerdown"));

            return (
                button.childElementCount > 0 &&
                button.getAnimations().length > 0
            );
        })
        .toBe(true);
});

test("the pieces of confetti stay when the press changes the words", async () => {
    const button = (words: string) => (
        <Button effects={["confetti"]}>{words}</Button>
    );
    const { host, redraw } = mount(button("Claim"));
    const drawn = host.firstElementChild as HTMLElement;
    await expect
        .poll(() => {
            drawn.dispatchEvent(new PointerEvent("pointerdown"));

            return drawn.childElementCount;
        })
        .toBeGreaterThan(0);

    redraw(button("Claimed"));

    expect(drawn.textContent).toBe("Claimed");
    expect(drawn.childElementCount).toBeGreaterThan(0);
});
