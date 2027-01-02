import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
    accordionClassName,
    accordionItemClassName,
    accordionTriggerClassName,
    collapsibleTriggerClassName,
    aspectRatioClassName,
    attachmentClassName,
    avatarClassName,
    badgeClassName,
    buttonGroupClassName,
    buttonClassName,
    cardClassName,
    cardPartClassName,
    containerClassName,
    dialogClassName,
    emptyClassName,
    gridClassName,
    iconClassName,
    imageClassName,
    labelClassName,
    linkClassName,
    listClassName,
    listItemClassName,
    loaderClassName,
    progressClassName,
    scrollAreaClassName,
    skeletonClassName,
    stackClassName,
    stickyBoxClassName,
    textClassName,
    textFormatClassName,
    timelineClassName,
    visuallyHiddenClassName,
} from "../../core.js";
import { draw, host, pictureUrl, sentence, tableOf } from "./draw.js";

/** What a Link that is not drawn as a Button gives beside its look. */
const linkRest = {
    markSide: "bottom",
    button: "none",
    size: "md",
} as const;

test.each([
    ["Avatar", avatarClassName({ size: "md", radius: "full" }), 40, 40],
    ["Icon", iconClassName("md"), 20, 20],
    ["Loader", loaderClassName("spin"), 16, 16],
    [
        "ring Progress",
        progressClassName({ shape: "ring", variant: "primary", size: "md" }),
        24,
        24,
    ],
    [
        "circle Skeleton",
        skeletonClassName({ shape: "circle", animation: "pulse" }),
        40,
        40,
    ],
])("the %s keeps its size beside long text", (_, classes, width, height) => {
    const target = draw(
        `<div class="flex"><span data-target class="${classes}"></span><p>${sentence}</p></div>`,
    );

    expect([target.offsetWidth, target.offsetHeight]).toEqual([width, height]);
});

test.each([
    ["Label", "label", labelClassName({ size: "md", color: "default" })],
    [
        "Link",
        "a",
        linkClassName({ variant: "inline", mark: "underline", ...linkRest }),
    ],
    ["Text", "p", textClassName({ variant: "body", color: "default" })],
])("a %s keeps a short word whole in a cell", (_, tag, classes) => {
    const word = `<${tag} data-target class="${classes}">Completed</${tag}>`;
    const target = draw(tableOf([word, sentence, sentence]));
    const range = document.createRange();
    range.selectNodeContents(target);

    expect(range.getClientRects().length).toBe(1);
});

test("the footer of a Card wraps its Buttons inside a narrow Card", () => {
    const button = buttonClassName({
        variant: "primary",
        size: "md",
    });
    const target = draw(
        `<div class="${cardClassName({ variant: "raised", size: "md", radius: "lg" })}"><div data-target class="${cardPartClassName("footer")}">
            <button class="${button}">Save draft</button>
            <button class="${button}">Preview page</button>
            <button class="${button}">Publish</button>
        </div></div>`,
    );

    expect(target.scrollWidth).toBe(target.clientWidth);
});

test("words hidden inside a ScrollArea do not make the page longer", () => {
    const area = scrollAreaClassName({ orientation: "both", smooth: false });
    const target = draw(
        `<div data-target class="relative" style="height:100px"><div class="${area}">
            <div style="height:5000px"></div>
            <span class="${visuallyHiddenClassName()}">Trending up</span>
        </div></div>`,
    );

    expect(target.scrollHeight).toBe(100);
});

test("a Table wider than its place scrolls in its own box", () => {
    draw(tableOf(Array(4).fill("https://example.com/a/long/path")));
    const wide = host.firstElementChild as HTMLElement;

    expect(wide.scrollWidth).toBeGreaterThan(320);
    expect(host.scrollWidth).toBe(320);
    expect(wide.offsetWidth).toBe(320);

    draw(tableOf(["Ada"]));
    expect(host.querySelector("table")?.offsetWidth).toBe(320);
    expect(host.firstElementChild?.scrollWidth).toBe(320);
});

test("a Link inside a VisuallyHidden shows while it has focus", () => {
    const target = draw(
        `<span data-target class="${visuallyHiddenClassName()}"><a href="#main">Skip to content</a></span>`,
    );
    const link = target.querySelector("a") as HTMLElement;

    expect(target.offsetWidth).toBe(1);
    link.focus();
    expect(target.offsetWidth).toBeGreaterThanOrEqual(link.offsetWidth);
    link.blur();
    expect(target.offsetWidth).toBe(1);
});

test.each([
    ["small", "small", 0],
    ["subscript", "sub", -1],
    ["superscript", "sup", 1],
] as const)(
    "a %s is smaller than any words around it and is moved once",
    (format, tag, direction) => {
        const inline = textFormatClassName(format);
        for (const size of [12, 16, 36]) {
            const mark = `<i style="display:inline-block"></i>`;
            const target = draw(
                `<p style="font-size:${String(size)}px">${mark}<${tag} data-target class="${inline}">${mark}2</${tag}></p>`,
            );
            const [line, own] = [...host.querySelectorAll("i")].map(
                (item) => item.getBoundingClientRect().bottom,
            ) as [number, number];

            expect(
                Number.parseFloat(getComputedStyle(target).fontSize),
            ).toBeLessThan(size);
            // A browser lifts by about a third of the size, and lowers by less.
            expect(Math.sign(Math.round(line - own))).toBe(direction);
            expect(Math.abs(line - own)).toBeLessThan(size * 0.45);
        }
    },
);

const stack = {
    direction: "column",
    gap: "md",
    align: "stretch",
    justify: "start",
} as const;
const containers = [
    ["AspectRatio", aspectRatioClassName("video")],
    ["Attachment", attachmentClassName({ state: "ready", layout: "row" })],
    ["ButtonGroup", buttonGroupClassName("row")],
    ["Card", cardClassName({ variant: "raised", size: "md", radius: "lg" })],
    ["Container", containerClassName("desktop")],
    ["Empty", emptyClassName()],
    ["Grid", gridClassName({ columns: "2", gap: "md" })],
    ["List", listClassName("ul")],
    ["Stack", stackClassName(stack)],
    ["StickyBox", stickyBoxClassName("top")],
    ["Timeline", timelineClassName({ orientation: "vertical", size: "md" })],
] as const;

test.each(containers)(
    "a wide Table scrolls inside a %s in a row or a Stack that does not stretch",
    (name, classes) => {
        const table = tableOf(Array(6).fill("Completed"));
        const inside =
            name === "List" || name === "Timeline"
                ? `<div class="${listItemClassName("default")}">${table}</div>`
                : table;
        for (const outer of [
            { ...stack, direction: "row" },
            { ...stack, align: "start" },
            { ...stack, align: "center" },
        ] as const) {
            draw(
                `<div class="${stackClassName(outer)}"><div class="${classes}">${inside}</div></div>`,
            );
            expect(host.scrollWidth, JSON.stringify(outer)).toBe(320);
        }
    },
);

test("a numbered List has room for the number of its item 999", () => {
    const target = draw(
        `<ol data-target class="${listClassName("ol")}"><li class="${listItemClassName("default")}"><span style="white-space:pre">999. </span></li></ol>`,
    );
    const number = target.querySelector("span") as HTMLElement;

    expect(
        Number.parseFloat(getComputedStyle(target).paddingInlineStart),
    ).toBeGreaterThanOrEqual(number.offsetWidth);
});

test("an image in an AspectRatio or in a Link there fills the box, and keeps its own fit", () => {
    const src = pictureUrl(400, 100);
    /** The width, the height and the fit of an image drawn in a square box. */
    const measure = (html: string) => {
        const image = draw(
            `<div class="${aspectRatioClassName("square")}">${html}</div>`,
        );

        return [
            image.offsetWidth,
            image.offsetHeight,
            getComputedStyle(image).objectFit,
        ];
    };

    const plain = `<img data-target src="${src}" alt="">`;
    const contained = `<img data-target class="${imageClassName("contain")}" src="${src}" alt="">`;
    expect(measure(plain)).toEqual([320, 320, "cover"]);
    expect(measure(contained)).toEqual([320, 320, "contain"]);
    expect(
        measure(
            `<a class="${linkClassName({ variant: "inline", mark: "underline", ...linkRest })}">${plain}</a>`,
        ),
    ).toEqual([320, 320, "cover"]);
});

test.each([
    [
        "line Skeleton",
        skeletonClassName({ shape: "line", animation: "pulse" }),
        96,
        16,
    ],
    [
        "block Skeleton",
        skeletonClassName({ shape: "block", animation: "pulse" }),
        96,
        96,
    ],
    [
        "bar Progress",
        progressClassName({ shape: "bar", variant: "primary", size: "md" }),
        98,
        8,
    ],
])(
    "a %s shows where nothing else gives a width, and fits a small place",
    (_, classes, width, height) => {
        const mark = `<div data-target class="${classes}"><div class="h-full"></div></div>`;
        const beside = draw(
            `<div class="${stackClassName({ ...stack, direction: "row" })}"><i>CPU</i><div class="${stackClassName(stack)}">${mark}</div></div>`,
        );
        expect([beside.offsetWidth, beside.offsetHeight]).toEqual([
            width,
            height,
        ]);

        const small = draw(
            `<div style="width:64px;overflow:auto">${mark}</div>`,
        );
        expect(small.offsetWidth).toBe(64);
        expect(small.parentElement?.scrollWidth).toBe(64);
        const fill = small.firstElementChild as HTMLElement;
        expect(fill.offsetTop - small.offsetTop).toBeLessThanOrEqual(1);

        expect(draw(mark).offsetWidth).toBe(320);
    },
);

test("a Badge is as tall as its size in a taller row", () => {
    /** Draws a Badge with this label in a row, beside a tall box. */
    const badgeBeside = (label: string) =>
        draw(
            `<div class="${stackClassName({ ...stack, direction: "row" })}"><div style="height:200px"></div><span data-target class="${badgeClassName({ variant: "primary", size: "md", radius: "full" })}">${label}</span></div>`,
        );

    expect(badgeBeside("New").offsetHeight).toBe(22);
    const long = badgeBeside(sentence);
    expect(long.offsetHeight).toBeGreaterThan(22);
    expect(long.scrollHeight).toBeLessThanOrEqual(long.offsetHeight);
});

const image = `<img class="${imageClassName("cover")}" src="${pictureUrl(200, 100)}" alt="">`;
const icon = `<svg class="${iconClassName("md")}" viewBox="0 0 24 24"></svg>`;
const card = `<div data-target class="${cardClassName({ variant: "raised", size: "md", radius: "lg" })}">Harbour</div>`;
const heading = `<h2 class="${textClassName({ variant: "title", color: "default" })}">Harbour</h2>`;

test("a Badge in a Stack is as wide as its words", () => {
    const target = draw(
        `<div class="${stackClassName(stack)}"><span data-target class="${badgeClassName({ variant: "primary", size: "md", radius: "full" })}">New</span></div>`,
    );

    expect(target.offsetWidth).toBeLessThan(80);
});

test.each([
    ["words", "Harbour", ""],
    ["an Icon", icon, ""],
    ["an Image", image, ""],
    [
        "a Text",
        `<p class="${textClassName({ variant: "body", color: "default" })}">Harbour</p>`,
        "",
    ],
    ["a heading", heading, ""],
    ["a Card", card, ""],
    ["an Image in an AspectRatio", image, aspectRatioClassName("video")],
])("a Link that holds %s shows its focus ring", async (_, inside, box) => {
    draw(
        `<div style="padding:8px"><div class="${box}"><a href="#x" class="${linkClassName({ variant: "inline", mark: "underline", ...linkRest })}">${inside}</a></div></div>`,
    );
    await host.querySelector("img")?.decode();
    /** The host as a picture. */
    const look = () => page.screenshot({ element: host, save: false });

    const before = await look();
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement?.tagName).toBe("A");
    expect(await look()).not.toBe(before);
});

test.each([
    ["a Stack", stackClassName(stack)],
    ["a row Stack", stackClassName({ ...stack, direction: "row" })],
    ["the content of a Card", cardPartClassName("content")],
])("an Image in %s keeps its own size, and shrinks to fit", async (_, box) => {
    /** The size of a picture this wide and half as high, beside a tall box. */
    const sizeOf = async (width: number) => {
        const target = draw(
            `<div class="${box}"><img data-target class="${imageClassName("cover")}" src="${pictureUrl(width, width / 2)}" alt=""><div style="height:300px"></div></div>`,
        ) as HTMLImageElement;
        await target.decode();

        return [target.offsetWidth, target.offsetHeight];
    };

    expect(await sizeOf(48)).toEqual([48, 24]);
    expect(await sizeOf(2000)).toEqual([320, 160]);
});

test("an Icon after words stays on their line", () => {
    const target = draw(
        `<label class="${labelClassName({ size: "md", color: "default" })}"><span>Email</span><svg data-target class="${iconClassName("md")}"></svg></label>`,
    );
    const words = host.querySelector("span") as HTMLElement;

    expect(target.getBoundingClientRect().top).toBeLessThan(
        words.getBoundingClientRect().bottom,
    );
});

test("an open Dialog that is not modal covers a StickyBox after it", () => {
    const target = draw(
        `<dialog data-target class="${dialogClassName({ size: "md", padding: "md" })}">Delete it?</dialog>
        <div class="${stickyBoxClassName("top")}" style="height:300px"></div>`,
    ) as HTMLDialogElement;
    target.show();
    const { left, top } = target.getBoundingClientRect();

    expect(document.elementFromPoint(left + 5, top + 5)).toBe(target);
});

test("a Card in a Link keeps the width it has outside one", () => {
    const link = linkClassName({
        variant: "inline",
        mark: "underline",
        ...linkRest,
    });

    expect(draw(`<a href="#x" class="${link}">${card}</a>`).offsetWidth).toBe(
        draw(card).offsetWidth,
    );
});

test("a StickyBox covers the focused button of a ButtonGroup below it", async () => {
    draw(
        `<div style="height:60px;overflow:auto">
            <div class="${stickyBoxClassName("top")}" style="height:50px"></div>
            <div class="${buttonGroupClassName("row")}"><button style="height:40px">Save</button></div>
            <div style="height:200px"></div>
        </div>`,
    );
    const button = host.querySelector("button") as HTMLElement;
    while (document.activeElement !== button) {
        await userEvent.keyboard("{Tab}");
    }
    const scroller = host.firstElementChild as HTMLElement;
    scroller.scrollTop = 40;
    const { left, top } = button.getBoundingClientRect();

    expect(document.elementFromPoint(left + 5, top + 5)?.className).toBe(
        stickyBoxClassName("top"),
    );
});

test.each([
    ["row", "primary", "InlineStart"],
    ["row", "outline", "InlineStart"],
    ["column", "primary", "BlockStart"],
    ["column", "ghost", "BlockStart"],
] as const)(
    "a ButtonGroup in a %s draws one line between %s Buttons",
    (orientation, variant, side) => {
        const button = `<button class="${buttonClassName({ variant, size: "md" })}">Save</button>`;
        const node = `<div style="display:contents">${button}</div>`;
        for (const item of [button, node]) {
            draw(
                `<div class="${buttonGroupClassName(orientation)}">${item.repeat(3)}</div><hr>`,
            );
            const line = getComputedStyle(
                host.querySelector("hr") as HTMLElement,
            ).borderTopColor;
            const [first, ...others] = host.querySelectorAll("button");

            expect(
                getComputedStyle(first as HTMLElement)[`border${side}Width`],
            ).toBe(variant === "outline" ? "1px" : "0px");
            for (const other of others) {
                const drawn = getComputedStyle(other);
                expect(drawn[`border${side}Width`]).toBe("1px");
                expect(drawn[`border${side}Color`]).toBe(line);
                // The line covers the end of the outline before it.
                expect(drawn[`margin${side}`]).toBe("-1px");
                expect(drawn.borderInlineEndWidth).toBe(
                    variant === "outline" ? "1px" : "0px",
                );
            }
        }
    },
);

test.each([
    ["alone", (section: string) => section],
    [
        "in a Page document",
        (section: string) =>
            `<div data-ui-node="n" style="display:contents">${section}</div>`,
    ],
])("an Accordion %s has a line between its sections only", (_, frame) => {
    const section = frame(
        `<div data-section class="${accordionItemClassName()}">Shipping</div>`,
    );
    draw(
        `<div class="${accordionClassName()}">${section}${section}${section}</div>`,
    );

    expect(
        [...host.querySelectorAll("[data-section]")].map(
            (one) => getComputedStyle(one).borderBottomWidth,
        ),
    ).toEqual(["1px", "1px", "0px"]);
});

test.each([
    ["alone", (section: string) => section],
    [
        "in a Page document",
        (section: string) =>
            `<div data-ui-node="n" style="display:contents">${section}</div>`,
    ],
])("an Accordion %s is round at its ends only", (_, frame) => {
    const title = `${collapsibleTriggerClassName("ghost")} ${accordionTriggerClassName()}`;
    const accordion = (...sections: readonly string[]): string =>
        `<div class="${accordionClassName()}">${sections.map(frame).join("")}</div>`;
    const section = (open: boolean, content = ""): string =>
        `<div><h3><button class="${title}" aria-expanded="${String(open)}"></button></h3>${content}</div>`;
    /** The top and the bottom corner of each title. */
    const corners = (html: string): string[] => {
        draw(html);

        return [...host.querySelectorAll("button")].map((one) => {
            const style = getComputedStyle(one);

            return `${style.borderTopLeftRadius} ${style.borderBottomLeftRadius}`;
        });
    };

    expect(
        corners(accordion(section(false), section(false), section(false))),
    ).toEqual(["6px 0px", "0px 0px", "0px 6px"]);
    expect(corners(accordion(section(true), section(true)))).toEqual([
        "6px 0px",
        "0px 0px",
    ]);
    expect(corners(accordion(section(false)))).toEqual(["6px 6px"]);

    const inner = accordion(section(false), section(false), section(false));
    expect(corners(accordion(section(true, inner), section(false)))).toEqual([
        "6px 0px",
        "6px 0px",
        "0px 0px",
        "0px 6px",
        "0px 6px",
    ]);
});
