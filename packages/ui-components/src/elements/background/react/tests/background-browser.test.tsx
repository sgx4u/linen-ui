import { act, createRef, StrictMode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { draw, host as styled } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import {
    backgroundColors,
    backgroundEffectColors,
    backgroundItemColors,
    backgroundShapeColors,
    backgroundShapePositions,
    backgroundItemShapes,
    backgroundShapeClassName,
    backgroundShapes,
    backgroundPatternImage,
    backgroundPatterns,
} from "../../core/background-definition.js";
import { Background } from "../background.js";

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

/** Lets this many milliseconds go by. */
function wait(milliseconds: number): void {
    act(() => {
        vi.advanceTimersByTime(milliseconds);
    });
}

/** The color each corner of the `bg-gradient` Background in `root` has. */
const cornersOf = (root: Element): string[] =>
    [...root.querySelectorAll("[data-slot=background-gradient]")].map(
        ({ classList }) =>
            [...classList].find((name) => name.startsWith("bg-")) ?? "",
    );

/** Three colors of `list` from `start` on, as a gradient shows them. */
const threeOf = (list: readonly string[], start: number): string[] =>
    [0, 1, 2].map((index) => list[(start + index) % list.length] ?? "");

test("a gradient shows three colors, which move on every two seconds and start again", () => {
    const { host } = mount(<Background />);
    const root = host.firstElementChild!;

    expect(root.getAttribute("aria-hidden")).toBe("true");
    for (const step of [0, 1, 2, 3, 4]) {
        expect(cornersOf(root)).toEqual(threeOf(backgroundColors, step));
        wait(1999);
        expect(cornersOf(root)).toEqual(threeOf(backgroundColors, step));
        wait(1);
    }
});

test("your colors and interval are used", () => {
    const { host, redraw } = mount(
        <Background colors={["bg-danger", "bg-success"]} interval={100} />,
    );
    const root = host.firstElementChild!;

    expect(cornersOf(root)).toEqual(["bg-danger", "bg-success", "bg-danger"]);
    expect(
        root.querySelector<HTMLElement>("[data-slot=background-gradient]")
            ?.style.transitionDuration,
    ).toBe("100ms");
    wait(100);
    expect(cornersOf(root)).toEqual(["bg-success", "bg-danger", "bg-success"]);

    redraw(null);
    expect(vi.getTimerCount()).toBe(0);
});

test("a gradient has no texture until you choose one", () => {
    const { host, redraw } = mount(<Background />);
    const layer = host.querySelector<HTMLElement>("[data-slot=background-gradients]")!;

    expect(layer.style.maskImage).toBe("");
    redraw(<Background texture="grain" />);
    expect(layer.style.maskImage).toContain("feTurbulence");
    expect(cornersOf(host)).toEqual(threeOf(backgroundColors, 0));
});

test("each circle of a pulse goes through its own colors", () => {
    const { host } = mount(<Background variant="pulse" />);
    const circles = [
        ...host.querySelectorAll<HTMLElement>("[data-slot=background-circle]"),
    ];

    expect(circles.map((circle) => circle.style.animationDelay)).toEqual([
        "0s",
        "0.5s",
        "1s",
        "1.5s",
    ]);
    for (const step of [0, 1, 2, 0]) {
        for (const [index, { classList }] of circles.entries()) {
            expect(classList).toContain(backgroundItemColors[index]![step]);
        }
        wait(2000);
    }
});

test("there are as many circles as have colors, with the Props you give them", () => {
    const { host } = mount(
        <Background
            variant="pulse"
            itemColors={[["bg-danger"], ["bg-success"]]}
            itemPositions={["top-0", "top-10", "top-20"]}
            pulseCircleProps={{
                className: "size-60",
                style: { opacity: 0.5 },
            }}
        />,
    );
    const circles = [...host.querySelectorAll("span")];

    expect(circles).toHaveLength(2);
    for (const { classList, style } of circles) {
        expect(classList).toContain("size-60");
        expect(classList).not.toContain("size-96");
        expect(style.opacity).toBe("0.5");
    }
});

test("nothing changes while the reader asks for reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: true,
    } as MediaQueryList);
    const { host } = mount(<Background />);

    wait(10_000);
    expect(cornersOf(host)).toEqual(threeOf(backgroundColors, 0));
});

test("it has its place in the page, and your classes put it behind all of it", () => {
    draw(
        renderToStaticMarkup(
            <>
                <Background className="fixed inset-0 -z-10" />
                <Background variant="pulse" />
            </>,
        ),
    );
    const [page, box] = [...styled.children] as [HTMLElement, HTMLElement];

    expect(getComputedStyle(page).zIndex).toBe("-10");
    expect([page.offsetWidth, page.offsetHeight]).toEqual([
        document.documentElement.clientWidth,
        window.innerHeight,
    ]);
    expect([box.offsetWidth, box.offsetHeight]).toEqual([320, 160]);
    for (const element of styled.querySelectorAll("[data-slot=background-gradient], [data-slot=background-circle]")) {
        expect(getComputedStyle(element).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    }
});

test("another interval counts from then on, and the colors stay", () => {
    const { host, redraw } = mount(<Background />);
    wait(2000);
    expect(cornersOf(host)).toEqual(threeOf(backgroundColors, 1));

    redraw(<Background interval={500} />);
    expect(cornersOf(host)).toEqual(threeOf(backgroundColors, 1));
    wait(500);
    expect(cornersOf(host)).toEqual(threeOf(backgroundColors, 2));
    expect(vi.getTimerCount()).toBe(1);
});

test("your attributes and classes go to the root, under the colors", () => {
    const ref = createRef<HTMLDivElement>();
    const { host } = mount(
        <Background ref={ref} id="wash" className="bg-danger rounded-lg" />,
    );
    const root = host.firstElementChild!;

    expect(ref.current).toBe(root);
    expect(root.id).toBe("wash");
    expect(root.classList).toContain("bg-danger");
    expect(cornersOf(root)).toEqual(threeOf(backgroundColors, 0));
});

test("the circles are blurred, stay inside the box and take no press", () => {
    draw(
        renderToStaticMarkup(
            <Background
                variant="pulse"
                className="relative z-0 h-60"
                pulseCircleProps={{ className: "size-60" }}
            />,
        ),
    );
    const box = styled.firstElementChild!;
    const { overflow, pointerEvents } = getComputedStyle(box);

    expect([overflow, pointerEvents]).toEqual(["hidden", "none"]);
    const places = [...box.children].map((circle) => {
        const {
            filter,
            animationName,
            pointerEvents: press,
        } = getComputedStyle(circle);
        const { offsetWidth, offsetHeight, offsetLeft, offsetTop } =
            circle as HTMLElement;

        expect(filter).toBe("blur(64px)");
        expect(animationName).toBe("pulse");
        expect(press).toBe("none");
        expect([offsetWidth, offsetHeight]).toEqual([240, 240]);

        return `${String(offsetLeft)} ${String(offsetTop)}`;
    });
    expect(new Set(places).size).toBe(4);
});

/** The shapes of the `static` Background in `root`. */
const shapesOf = (root: Element): HTMLElement[] => [
    ...root.querySelectorAll<HTMLElement>("[data-slot=background-shape]"),
];

test("a static one has four forms of its own, and never changes", () => {
    const { host } = mount(<Background variant="static" />);
    const html = host.innerHTML;

    expect(vi.getTimerCount()).toBe(0);
    expect(shapesOf(host).map((shape) => shape.className)).toEqual(
        backgroundItemShapes.map((shape, index) =>
            [
                "absolute",
                backgroundShapeClassName(shape),
                backgroundShapePositions[index],
                backgroundShapeColors[index],
            ].join(" "),
        ),
    );
    wait(10_000);
    expect(host.innerHTML).toBe(html);
});

test("a static one takes your colors, places and forms, which start again", () => {
    const { host } = mount(
        <Background
            variant="static"
            colors={["bg-danger", "bg-success", "bg-warn"]}
            itemPositions={["top-0", "top-10", "top-20", "top-30"]}
            itemShapes={["size-10", "wedge"]}
        />,
    );

    expect(shapesOf(host).map((shape) => shape.className)).toEqual([
        "absolute size-10 top-0 bg-danger",
        `absolute ${backgroundShapeClassName("wedge")} top-10 bg-success`,
        "absolute size-10 top-20 bg-warn",
    ]);
});

test("the shapes have one blur, a part of the size of the box, and a grain by default", () => {
    draw(
        renderToStaticMarkup(<Background variant="static" className="h-60" />),
    );
    const layer = styled.querySelector("[data-slot=background-shapes]")!;
    const { filter, maskImage } = getComputedStyle(layer);

    // 13% of the 240 pixels of its height, which is the smaller side.
    expect(filter).toBe("blur(31.2px)");
    expect(maskImage).toContain("feTurbulence");
    expect(getComputedStyle(layer.parentElement!).height).toBe("240px");
});

test("each of the ten shapes has a form of its own, and the place can resize it", () => {
    draw(
        renderToStaticMarkup(
            <Background
                variant="static"
                className="h-60"
                colors={backgroundShapes.map(() => "bg-primary")}
                itemPositions={backgroundShapes.map(() => "h-20 w-30")}
                itemShapes={backgroundShapes}
            />,
        ),
    );
    const forms = shapesOf(styled).map((shape) => {
        const { borderRadius, clipPath, maskImage } = getComputedStyle(shape);
        expect([shape.offsetWidth, shape.offsetHeight]).toEqual([120, 80]);

        return [borderRadius, clipPath, maskImage].join(" ");
    });

    expect(forms).toHaveLength(10);
    expect(new Set(forms).size).toBe(10);
    expect(forms).not.toContain("0px none none");
});

test("each texture is another mask, and smooth has none", () => {
    const textures = [
        "smooth",
        "grain",
        "watercolor",
        "brushed",
        "dots",
        "lines",
    ] as const;
    const masks = textures.map((texture) => {
        draw(
            renderToStaticMarkup(
                <Background variant="static" texture={texture} />,
            ),
        );

        return getComputedStyle(
            styled.querySelector("[data-slot=background-shapes]")!,
        ).maskImage;
    });

    expect(masks[0]).toBe("none");
    expect(new Set(masks).size).toBe(6);
});

test("an animated one is painted over its colors, which stay as the still picture", async () => {
    const { host } = mount(<Background variant="animated" effect="waves" />);
    const layer = host.querySelector<HTMLElement>("[data-slot=background-effect]")!;
    const swatches = [...layer.firstElementChild!.children];

    expect(vi.getTimerCount()).toBe(0);
    expect(layer.style.maskImage).toBe("");
    expect(swatches).toHaveLength(backgroundEffectColors.length);
    for (const [index, { classList }] of swatches.entries()) {
        expect(classList).toContain(backgroundEffectColors[index]);
    }
    await act(async () => {
        await vi.waitFor(() => {
            expect(layer.querySelector("canvas")).not.toBeNull();
        });
    });
    expect(layer.firstElementChild!.classList).toContain("opacity-0");
});

test.each([{ speed: 0 }, { effect: "waves" }] as const)(
    "the picture stays while an animated one changes to %j",
    async (next) => {
        const { host, redraw } = mount(<Background variant="animated" />);
        const layer = host.querySelector("[data-slot=background-effect]")!;
        const colors = layer.firstElementChild!.classList;
        await act(async () => {
            await vi.waitFor(() => {
                expect(layer.querySelector("canvas")).not.toBeNull();
            });
        });
        const canvas = layer.querySelector("canvas");
        const link = vi.spyOn(WebGL2RenderingContext.prototype, "linkProgram");

        redraw(<Background variant="animated" {...next} />);
        expect(layer.querySelector("canvas")).toBe(canvas);
        expect(colors).toContain("opacity-0");
        expect(link).toHaveBeenCalledTimes("effect" in next ? 1 : 0);

        // The same settings again change nothing.
        redraw(<Background variant="animated" {...next} />);
        expect(link).toHaveBeenCalledTimes("effect" in next ? 1 : 0);

        redraw(null);
        expect(canvas!.isConnected).toBe(false);
    },
);

test("an animated one is painted in Strict Mode, and the still colors show when its picture is lost", async () => {
    const { host } = mount(
        <StrictMode>
            <Background variant="animated" />
        </StrictMode>,
    );
    const layer = host.querySelector("[data-slot=background-effect]")!;
    const colors = layer.firstElementChild!.classList;
    await act(async () => {
        await vi.waitFor(() => {
            expect(layer.querySelectorAll("canvas")).toHaveLength(1);
        });
    });
    expect(colors).toContain("opacity-0");

    await act(async () => {
        layer
            .querySelector("canvas")!
            .getContext("webgl2")!
            .getExtension("WEBGL_lose_context")!
            .loseContext();
        await vi.waitFor(() => {
            expect(layer.querySelector("canvas")).toBeNull();
        });
    });
    expect(colors).not.toContain("opacity-0");
    expect(colors).not.toContain("transition-opacity");
});

test("an animated one takes your colors and a texture", () => {
    const { host } = mount(
        <Background
            variant="animated"
            colors={["bg-danger", "bg-success"]}
            texture="grain"
        />,
    );
    const layer = host.querySelector<HTMLElement>("[data-slot=background-effect]")!;

    expect(layer.style.maskImage).toContain("feTurbulence");
    expect(
        [...layer.firstElementChild!.children].map(({ classList }) =>
            [...classList].at(-1),
        ),
    ).toEqual(["bg-danger", "bg-success"]);
});

test("every pattern draws some of its tile and leaves the rest, at every size", async () => {
    for (const pattern of backgroundPatterns) {
        for (const size of ["xs", "sm", "md", "lg", "xl"] as const) {
            const image = new Image();
            image.src = backgroundPatternImage(pattern, size).slice(5, -2);
            await image.decode();
            const canvas = document.createElement("canvas");
            canvas.width = image.width;
            canvas.height = image.height;
            const context = canvas.getContext("2d")!;
            context.drawImage(image, 0, 0);
            const { data } = context.getImageData(
                0,
                0,
                canvas.width,
                canvas.height,
            );
            const strengths = data.filter((_, index) => index % 4 === 3);
            const name = `${pattern} ${size}`;

            expect(Math.max(...strengths), name).toBeGreaterThan(0);
            expect(Math.min(...strengths), name).toBeLessThan(255);
        }
    }
});

test("a static one with no forms keeps its places and colors", () => {
    const { host } = mount(<Background variant="static" itemShapes={[]} />);

    expect(shapesOf(host).map((shape) => shape.className)).toEqual(
        backgroundShapeColors.map((color, index) =>
            ["absolute", backgroundShapePositions[index], color].join(" "),
        ),
    );
});

/** The two layers of the `pattern` Background in `root`: its fade and its color. */
const patternOf = (root: Element): readonly [HTMLElement, HTMLElement] => {
    const fade = root.querySelector<HTMLElement>("[data-slot=background-pattern]")!;

    return [fade, fade.firstElementChild as HTMLElement];
};

test("a pattern is medium gray dots that do not fade until you choose others", () => {
    const { host, redraw } = mount(<Background variant="pattern" />);
    const [fade, color] = patternOf(host);

    expect(vi.getTimerCount()).toBe(0);
    expect(fade.className).toBe("absolute inset-0");
    expect(color.className).toBe("absolute inset-0 bg-muted-light");
    expect(color.style.maskImage).toBe(backgroundPatternImage("dots", "md"));

    redraw(
        <Background
            variant="pattern"
            pattern="grid"
            patternSize="lg"
            fade="bottom"
            colors={["bg-danger", "bg-success"]}
        />,
    );
    expect(fade.className).toContain("linear-gradient(to_bottom");
    expect(color.className).toBe("absolute inset-0 bg-danger");
    expect(color.style.maskImage).toBe(backgroundPatternImage("grid", "lg"));
});

test.each([
    ["ltr", "start", "to left"],
    ["ltr", "end", "to right"],
    ["rtl", "start", "to right"],
    ["rtl", "end", "to left"],
] as const)(
    "in a page that reads %s, a pattern that fades at the %s does it %s",
    (dir, fade, towards) => {
        draw(
            renderToStaticMarkup(
                <div dir={dir}>
                    <Background variant="pattern" fade={fade} />
                </div>,
            ),
        );

        expect(getComputedStyle(patternOf(styled)[0]).maskImage).toContain(
            `linear-gradient(${towards}`,
        );
    },
);
