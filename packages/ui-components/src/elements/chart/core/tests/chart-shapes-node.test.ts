import { expect, test } from "vitest";
import {
    axisTicks,
    barPath,
    linePath,
    ringPath,
    stackValues,
    turnPoint,
} from "../chart-shapes.js";

test.each([
    [
        [12, 87],
        [0, 20, 40, 60, 80, 100],
    ],
    [
        [-87, -12],
        [-100, -80, -60, -40, -20, 0],
    ],
    [
        [-3, 3],
        [-4, -2, 0, 2, 4],
    ],
    [[0.3], [0, 0.1, 0.2, 0.3]],
    [[5], [0, 1, 2, 3, 4, 5]],
    [
        [25, 25],
        [0, 5, 10, 15, 20, 25],
    ],
    [
        [0, 0],
        [0, 0.2, 0.4, 0.6, 0.8, 1],
    ],
    [[], [0, 0.2, 0.4, 0.6, 0.8, 1]],
])("the axis of %j has the round numbers %j", (values, ticks) => {
    expect(axisTicks(values)).toEqual(ticks);
});

const points = [
    { x: 0, y: 10 },
    { x: 20, y: 0 },
];

test.each([
    ["linear", "M0 10L20 0"],
    ["smooth", "M0 10C10 10 10 0 20 0"],
    ["step", "M0 10H10V0H20"],
] as const)("a %s line is %s", (curve, path) => {
    expect(linePath(points, curve)).toBe(path);
});

test("a line of one point only moves there, and one of none is empty", () => {
    expect(linePath(points.slice(0, 1), "smooth")).toBe("M0 10");
    expect(linePath([], "linear")).toBe("");
});

test.each([
    [
        "goes up",
        { x: 0, y: 100, length: -40, thickness: 20, vertical: true },
        "M0 100v-36q0 -4 4 -4h12q4 0 4 4v36z",
    ],
    [
        "goes right",
        { x: 0, y: 0, length: 40, thickness: 20, vertical: false },
        "M0 0h36q4 0 4 4v12q0 4 -4 4h-36z",
    ],
    [
        "goes left",
        { x: 100, y: 0, length: -40, thickness: 20, vertical: false },
        "M100 0h-36q-4 0 -4 4v12q0 4 4 4h36z",
    ],
    [
        "is shorter than its corner",
        { x: 0, y: 0, length: 2, thickness: 20, vertical: true },
        "M0 0v0q0 2 2 2h16q2 0 2 -2v0z",
    ],
    [
        "is thinner than two corners",
        { x: 0, y: 0, length: 40, thickness: 4, vertical: true },
        "M0 0v38q0 2 2 2h0q2 0 2 -2v-38z",
    ],
    [
        "has another on it",
        {
            x: 0,
            y: 100,
            length: -40,
            thickness: 20,
            vertical: true,
            square: true,
        },
        "M0 100v-40q0 0 0 0h20q0 0 0 0v40z",
    ],
    [
        "has no length",
        { x: 0, y: 0, length: 0, thickness: 20, vertical: true },
        "M0 0v0q0 0 0 0h20q0 0 0 0v0z",
    ],
])("a bar that %s is round at its far end", (_, input, path) => {
    expect(barPath(input)).toBe(path);
});

test.each([
    [0, 0, -10],
    [0.25, 10, 0],
    [0.5, 0, 10],
    [0.75, -10, 0],
])("a turn of %f is at %f, %f", (turn, x, y) => {
    expect(turnPoint(turn, 10)).toEqual({ x, y });
});

test.each([
    [
        "a quarter of a ring",
        { from: 0, to: 0.25, outer: 100, inner: 60 },
        "M0 -100A100 100 0 0 1 100 0L60 0A60 60 0 0 0 0 -60Z",
    ],
    [
        "three quarters of a ring",
        { from: 0, to: 0.75, outer: 100, inner: 60 },
        "M0 -100A100 100 0 1 1 -100 0L-60 0A60 60 0 1 0 0 -60Z",
    ],
    [
        "a full slice, which stops short of its start",
        { from: 0, to: 1, outer: 100, inner: 0 },
        "M0 -100A100 100 0 1 1 -0.063 -100L0 0A0 0 0 1 0 0 0Z",
    ],
])("the outline of %s", (_, input, path) => {
    expect(ringPath(input)).toBe(path);
});

test("numbers stand on those under them of the same sign", () => {
    const values = [
        [2, -1],
        [3, -4],
    ];

    expect(stackValues(values, false)).toEqual([
        [
            [0, 2],
            [0, -1],
        ],
        [
            [0, 3],
            [0, -4],
        ],
    ]);
    expect(stackValues(values, true)[1]).toEqual([
        [2, 5],
        [-1, -5],
    ]);
    // A series with fewer numbers counts as zero.
    expect(stackValues([[1], [2, 3]], true)[1]).toEqual([
        [1, 3],
        [0, 3],
    ]);
});

test("percent stacks share the whole, and nothing has no share", () => {
    expect(stackValues([[1, 0], [-3]], "percent")).toEqual([
        [
            [0, 25],
            [0, 0],
        ],
        [[0, -75]],
    ]);
});
