import {
    act,
    createRef,
    type ReactElement,
    type Ref,
    useLayoutEffect,
} from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { mount } from "@linen-ui/components/tests/mount";
import {
    useEffects,
    type EffectsByNameType,
    type EffectType,
} from "../use-effects.js";

const stop = vi.fn();
const glow = vi.fn<EffectType>(() => stop);
const ripple = vi.fn<EffectType>(() => stop);
const byName: EffectsByNameType<"glow" | "ripple"> = { glow, ripple };

beforeEach(() => {
    vi.clearAllMocks();
});

/** A box with the effects given. */
function Box({
    effects,
    boxRef,
}: {
    readonly effects?: readonly ("glow" | "ripple")[];
    readonly boxRef?: Ref<HTMLDivElement>;
}): ReactElement {
    return <div ref={useEffects({ effects, byName, ref: boxRef })} />;
}

/** Lets the effects start. */
async function settle(): Promise<void> {
    await act(async () => {
        await Promise.resolve();
    });
}

test("an effect runs once it is named, and until it is not", async () => {
    const ref = createRef<HTMLDivElement>();
    const { host, redraw } = mount(<Box boxRef={ref} />);
    const box = host.firstElementChild;
    await settle();
    expect(glow).not.toHaveBeenCalled();
    expect(ref.current).toBe(box);

    redraw(<Box boxRef={ref} effects={["glow", "glow"]} />);
    await settle();
    expect(glow.mock.calls).toEqual([[box]]);
    expect(ripple).not.toHaveBeenCalled();
    expect(ref.current).toBe(box);

    // A new list with the same names changes nothing.
    redraw(<Box boxRef={ref} effects={["glow", "glow"]} />);
    await settle();
    expect(glow).toHaveBeenCalledOnce();
    expect(stop).not.toHaveBeenCalled();

    redraw(<Box boxRef={ref} effects={[]} />);
    expect(stop).toHaveBeenCalledOnce();
    expect(ref.current).toBe(box);
});

test("an element can have several, and all of them stop with it", async () => {
    const { redraw } = mount(<Box effects={["glow", "ripple"]} />);
    await settle();
    expect(glow).toHaveBeenCalledOnce();
    expect(ripple).toHaveBeenCalledOnce();

    redraw(null);
    expect(stop).toHaveBeenCalledTimes(2);
});

test("one on an element that is gone at once does not start", async () => {
    const { redraw } = mount(<Box effects={["glow"]} />);
    redraw(null);
    await settle();

    expect(glow.mock.calls.length).toBe(stop.mock.calls.length);
});

test("an effect starts after the layout effects of its Component, and before the paint", async () => {
    const order: string[] = [];
    glow.mockImplementationOnce(() => {
        order.push("effect");

        return stop;
    });
    /** A box that opens in a layout effect, as a layer does. */
    function Layer(): ReactElement {
        const ref = useEffects<"glow" | "ripple", HTMLDivElement>({
            effects: ["glow"],
            byName,
            ref: undefined,
        });
        useLayoutEffect(() => {
            order.push("open");
            requestAnimationFrame(() => {
                order.push("paint");
            });
        }, []);

        return <div ref={ref} />;
    }
    mount(<Layer />);

    await expect.poll(() => order).toEqual(["open", "effect", "paint"]);
});
