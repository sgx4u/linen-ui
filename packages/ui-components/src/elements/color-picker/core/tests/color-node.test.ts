import { expect, test } from "vitest";
import {
    emptiestPlace,
    formatColor,
    formatColorValue,
    gradientCss,
    parseColor,
    parseGradient,
    startGradient,
} from "../color.js";

/** The color a text names; the test fails when it names none. */
function read(text: string) {
    const color = parseColor(text);
    if (color === undefined) throw new Error(`no color: ${text}`);

    return color;
}

test.each([
    ["#ff0000", 0, 1, 1, 1],
    ["#f00", 0, 1, 1, 1],
    ["0f0", 120, 1, 1, 1],
    ["#00f8", 240, 1, 1, 136 / 255],
    ["#00ff0080", 120, 1, 1, 128 / 255],
    ["#ff0080", (6 - 128 / 255) * 60, 1, 1, 1],
    ["  RGB(255 255 255)  ", 0, 0, 1, 1],
    ["rgb(0, 0, 255)", 240, 1, 1, 1],
    ["rgba(0 0 255 / 50%)", 240, 1, 1, 0.5],
    ["rgba(100%, 0%, 0%, .25)", 0, 1, 1, 0.25],
    ["rgb(999 0 0 / 7)", 0, 1, 1, 1],
    ["hsl(120, 100%, 25%)", 120, 1, 0.5, 1],
    ["hsl(360deg 100% 50%)", 0, 1, 1, 1],
    ["hsla(0 0% 0% / 0.5)", 0, 0, 0, 0.5],
    ["Red", 0, 1, 1, 1],
    ["oklch(1 0 0)", 0, 0, 1, 1],
])("%s is read", (text, hue, saturation, brightness, alpha) => {
    const color = read(text);

    expect(color.hue).toBeCloseTo(hue);
    expect(color.saturation).toBeCloseTo(saturation);
    expect(color.brightness).toBeCloseTo(brightness);
    expect(color.alpha).toBeCloseTo(alpha);
});

test.each([
    "",
    "nocolor",
    "#ff",
    "#fffff",
    "#ggg",
    "rgb(1 2)",
    "cmyk(1 2 3)",
    "rgb(. . .)",
    "rgb(1.2.3 0 0)",
    "hsl(. 50% 50%)",
    "rgb(0 0 0 / .)",
    "rgb(10deg 0 0)",
    "hsl(50% 50% 50%)",
])("%j is not a color", (text) => {
    expect(parseColor(text)).toBeUndefined();
});

const red = { hue: 0, saturation: 1, brightness: 1, alpha: 1 };
const white = { ...red, saturation: 0 };
const black = { ...white, brightness: 0 };

test.each([
    [red, "hex", "#ff0000"],
    [red, "rgb", "rgb(255 0 0)"],
    [red, "hsl", "hsl(0 100% 50%)"],
    [{ ...red, alpha: 0.5 }, "hex", "#ff000080"],
    [{ ...red, alpha: 0.5 }, "rgb", "rgb(255 0 0 / 0.5)"],
    [{ ...red, alpha: 0.333 }, "hsl", "hsl(0 100% 50% / 0.333)"],
    [{ ...red, alpha: 0 }, "hex", "#ff000000"],
    [{ ...red, hue: 360 }, "hex", "#ff0000"],
    [white, "hsl", "hsl(0 0% 100%)"],
    [black, "hsl", "hsl(0 0% 0%)"],
] as const)("%o is written as %s: %s", (color, format, text) => {
    expect(formatColor(color, format)).toBe(text);
});

test.each([
    "#000000",
    "#ffffff",
    "#808080",
    "#ff0000",
    "#00ff00",
    "#0000ff",
    "#ffff00",
    "#00ffff",
    "#ff00ff",
    "#123456",
    "#fedcba",
    "#ff000080",
])("%s is the same after it is read and written", (hex) => {
    expect(formatColor(read(hex), "hex")).toBe(hex);
    expect(formatColor(read(formatColor(read(hex), "rgb")), "hex")).toBe(hex);
});

test.each(["hsl(210 50% 40%)", "hsl(0 100% 50% / 0.5)", "hsl(300 25% 74.9%)"])(
    "%s is the same after it is read and written",
    (hsl) => {
        expect(formatColor(read(hsl), "hsl")).toBe(hsl);
    },
);

const stops = [
    { color: "#0000ff", position: 100 },
    { color: "#ff0000", position: 0 },
];

test.each([
    ["linear", "linear-gradient(90deg, #ff0000 0%, #0000ff 100%)"],
    ["radial", "radial-gradient(#ff0000 0%, #0000ff 100%)"],
    ["conic", "conic-gradient(from 90deg, #ff0000 0%, #0000ff 100%)"],
] as const)(
    "a %s gradient has its colors in the order of their places",
    (type, css) => {
        expect(gradientCss({ type, angle: 90, stops })).toBe(css);
        expect(stops[0]?.position).toBe(100);
    },
);

test("a gradient is read back as it is written", () => {
    const stops = [
        { color: "rgb(1 2 3 / 0.5)", position: 10 },
        { color: "#0000ff", position: 80 },
    ];
    for (const type of ["linear", "conic"] as const) {
        const gradient = { type, angle: 45, stops };
        expect(parseGradient(gradientCss(gradient))).toEqual(gradient);
    }
    expect(
        parseGradient("radial-gradient(rgb(1, 2, 3), red 30%, blue)"),
    ).toEqual({
        type: "radial",
        angle: 90,
        stops: [
            { color: "rgb(1, 2, 3)", position: 0 },
            { color: "red", position: 30 },
            { color: "blue", position: 100 },
        ],
    });
    expect(parseGradient("linear-gradient(red, blue)")?.angle).toBe(180);
});

test.each([
    ["red, lime, blue, black", [0, 33, 67, 100]],
    ["red 50%, lime, blue", [50, 75, 100]],
    ["red, lime 80%, blue, black", [0, 80, 90, 100]],
    ["red, lime, blue, black 30%", [0, 10, 20, 30]],
])(
    "the colors of %s without a place are spread as CSS does",
    (colors, places) => {
        expect(
            parseGradient(`linear-gradient(90deg, ${colors})`)?.stops.map(
                ({ position }) => position,
            ),
        ).toEqual(places);
    },
);

test.each([
    "#ff0000",
    "linear-gradient(red)",
    "linear-gradient(90deg, red, nocolor)",
    "radial-gradient(circle, red, blue)",
])("%j is not a gradient it can change", (text) => {
    expect(parseGradient(text)).toBeUndefined();
});

test("a color and each color of a gradient are written in another format", () => {
    expect(formatColorValue("#ff000080", { format: "rgb", alpha: false })).toBe("rgb(255 0 0)");
    expect(
        formatColorValue("linear-gradient(90deg, #f00 0%, #00f 100%)", {
            format: "rgb",
            alpha: true,
        }),
    ).toBe("linear-gradient(90deg, rgb(255 0 0) 0%, rgb(0 0 255) 100%)");
    expect(formatColorValue("none", { format: "hex", alpha: true })).toBe("none");
});

test("a new color goes to the widest space", () => {
    expect(emptiestPlace(startGradient.stops)).toBe(50);
    const places = [100, 0, 20].map((position) => ({ color: "red", position }));
    expect(emptiestPlace(places)).toBe(60);
});
