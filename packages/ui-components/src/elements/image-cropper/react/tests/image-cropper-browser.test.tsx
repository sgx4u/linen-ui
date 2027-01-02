import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cropImage } from "../../core/crop-image.js";
import { imageCropperProps } from "../../core/image-cropper-definition.js";
import { mount } from "../../../../tests/mount.js";
import {
    ImageCropper,
    ImageCropperArea,
    ImageCropperPreview,
    ImageCropperReset,
    ImageCropperRotation,
    ImageCropperZoom,
    type ImageCropperPropsType,
} from "../image-cropper.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

/** A 400 by 200 picture, red on the left and blue on the right. */
function picture(): string {
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 200;
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    context.fillStyle = "#f00";
    context.fillRect(0, 0, 200, 200);
    context.fillStyle = "#00f";
    context.fillRect(200, 0, 200, 200);

    return canvas.toDataURL();
}

function Cropper(
    props: Partial<ImageCropperPropsType> & {
        readonly children?: React.ReactNode;
    },
): React.ReactElement {
    return (
        <ImageCropper
            src={picture()}
            alt="Colors"
            style={{ width: 400 }}
            {...props}
        >
            <ImageCropperArea />
            <ImageCropperZoom />
            <ImageCropperRotation />
            <ImageCropperPreview />
            <ImageCropperReset />
        </ImageCropper>
    );
}

const windowOf = (): HTMLElement =>
    page.getByRole("group", { name: "Crop window" }).element() as HTMLElement;
const lastCrop = (spy: ReturnType<typeof vi.fn>): number[] => {
    const { x, y, width, height } = spy.mock.lastCall?.[0] as Record<
        string,
        number
    >;

    return [x, y, width, height].map(
        (part) => Math.round((part as number) * 1000) / 1000,
    );
};
const loaded = (): Promise<void> =>
    vi.waitFor(() => expect(windowOf()).toBeTruthy());
/** Presses, moves and lets go, in shares of the area. */
function drag(
    target: Element,
    from: readonly [number, number],
    to: readonly [number, number],
): void {
    const area = document.querySelector("[data-slot=image-cropper-area]") as HTMLElement;
    const box = area.getBoundingClientRect();
    const event = (type: string, [x, y]: readonly [number, number]): void => {
        act(() => {
            target.dispatchEvent(
                new PointerEvent(type, {
                    bubbles: true,
                    pointerId: 1,
                    button: 0,
                    clientX: box.left + x * box.width,
                    clientY: box.top + y * box.height,
                }),
            );
        });
    };
    // A made pointer cannot be captured.
    area.setPointerCapture = () => {};
    event("pointerdown", from);
    event("pointermove", to);
    event("pointerup", to);
}

test("the loaded picture gives the largest window, and the keys move and resize it", async () => {
    const onCropChange = vi.fn();
    mount(<Cropper aspect={1} onCropChange={onCropChange} />);
    await loaded();
    await vi.waitFor(() => expect(onCropChange).toHaveBeenCalledTimes(1));

    expect(lastCrop(onCropChange)).toEqual([0.25, 0, 0.5, 1]);
    windowOf().focus();
    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowDown}");
    expect(lastCrop(onCropChange)).toEqual([0.27, 0, 0.5, 1]);
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    expect(lastCrop(onCropChange)).toEqual([0.27, 0, 0.49, 0.98]);
    await userEvent.keyboard("a");
    expect(document.body.textContent).toContain("Left 27%");
});

test("a drag moves the window, a handle resizes it, and a press brings a place into it", async () => {
    const onCropChange = vi.fn();
    mount(
        <Cropper
            defaultCrop={{ x: 0.25, y: 0.25, width: 0.5, height: 0.5 }}
            onCropChange={onCropChange}
        />,
    );
    await loaded();

    drag(windowOf(), [0.5, 0.5], [0.6, 0.5]);
    expect(lastCrop(onCropChange)).toEqual([0.35, 0.25, 0.5, 0.5]);
    drag(
        windowOf().querySelector("[data-crop=se]") as Element,
        [0.85, 0.75],
        [0.75, 0.65],
    );
    expect(lastCrop(onCropChange)).toEqual([0.35, 0.25, 0.4, 0.4]);
    const area = document.querySelector("[data-slot=image-cropper-area]") as Element;
    drag(area, [0.2, 0.2], [0.2, 0.2]);
    expect(lastCrop(onCropChange)).toEqual([0, 0, 0.4, 0.4]);
});

test("in a disabled fieldset the window takes no drag, press, key or wheel", async () => {
    const onCropChange = vi.fn();
    const onZoomChange = vi.fn();
    const drawn = (disabled: boolean) => (
        <fieldset disabled={disabled}>
            <Cropper
                defaultCrop={{ x: 0.25, y: 0.25, width: 0.5, height: 0.5 }}
                onCropChange={onCropChange}
                onZoomChange={onZoomChange}
            />
        </fieldset>
    );
    const { redraw } = mount(drawn(true));
    await loaded();
    await vi.waitFor(() => expect(onCropChange).toHaveBeenCalledOnce());
    const area = document.querySelector("[data-slot=image-cropper-area]") as HTMLElement;
    const box = area.getBoundingClientRect();

    drag(windowOf(), [0.5, 0.5], [0.6, 0.5]);
    drag(area, [0.1, 0.1], [0.1, 0.1]);
    windowOf().focus();
    await userEvent.keyboard("{ArrowRight}");
    act(() => {
        area.dispatchEvent(
            new WheelEvent("wheel", {
                bubbles: true,
                cancelable: true,
                ctrlKey: true,
                deltaY: -1000,
            }),
        );
    });

    // One that is disabled after the press takes no move and no release.
    for (const [target, type, to] of [
        [windowOf(), "pointermove", 50],
        [area, "pointerup", 5],
    ] as const) {
        redraw(drawn(false));
        const press = { bubbles: true, pointerId: 1, clientX: box.left + 5 };
        act(() => {
            target.dispatchEvent(new PointerEvent("pointerdown", press));
        });
        redraw(drawn(true));
        act(() => {
            target.dispatchEvent(
                new PointerEvent(type, { ...press, clientX: box.left + to }),
            );
            target.dispatchEvent(new PointerEvent("pointercancel", press));
        });
    }

    expect(onCropChange).toHaveBeenCalledOnce();
    expect(onZoomChange).not.toHaveBeenCalled();
});

test("zoom keeps the window on the screen, a drag around it moves the picture, and reset starts over", async () => {
    const onCropChange = vi.fn();
    const onZoomChange = vi.fn();
    mount(
        <Cropper
            defaultCrop={{ x: 0.25, y: 0.25, width: 0.5, height: 0.5 }}
            onCropChange={onCropChange}
            onZoomChange={onZoomChange}
        />,
    );
    await loaded();
    const zoom = page.getByRole("slider", { name: "Zoom" }).element();
    (zoom as HTMLElement).focus();
    await userEvent.keyboard("{End}");

    expect(onZoomChange).toHaveBeenLastCalledWith(3);
    expect(lastCrop(onCropChange)).toEqual([0.417, 0.417, 0.167, 0.167]);
    const area = document.querySelector("[data-slot=image-cropper-area]") as Element;
    drag(area, [0.1, 0.1], [0.4, 0.1]);
    expect(lastCrop(onCropChange)).toEqual([0.317, 0.417, 0.167, 0.167]);
    act(() => {
        area.dispatchEvent(
            new WheelEvent("wheel", {
                bubbles: true,
                cancelable: true,
                ctrlKey: true,
                deltaY: 1000,
            }),
        );
    });
    expect(onZoomChange).toHaveBeenLastCalledWith(1);
    await userEvent.click(page.getByRole("button", { name: "Reset" }));
    await vi.waitFor(() =>
        expect(lastCrop(onCropChange)).toEqual([0.25, 0.25, 0.5, 0.5]),
    );
});

test("the turn is straightened around its quarter, and a controlled window waits for its parent", async () => {
    const onCropChange = vi.fn();
    const onRotationChange = vi.fn();
    mount(
        <Cropper
            crop={{ x: 0, y: 0, width: 0.5, height: 0.5 }}
            rotation={90}
            onCropChange={onCropChange}
            onRotationChange={onRotationChange}
        />,
    );
    await loaded();
    const rotation = page.getByRole("slider", { name: "Rotation" }).element();
    (rotation as HTMLElement).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onRotationChange).toHaveBeenLastCalledWith(91);

    windowOf().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(lastCrop(onCropChange)).toEqual([0.01, 0, 0.5, 0.5]);
    expect(windowOf().style.left).toBe("0%");
});

test("the server render hydrates without errors and the window comes with the picture", async () => {
    const tree = <Cropper shape="round" />;
    const host = document.createElement("div");
    host.innerHTML = renderToString(tree);
    document.body.append(host);
    const errors = vi.fn();
    const root = await act(async () =>
        hydrateRoot(host, tree, { onRecoverableError: errors }),
    );
    await loaded();

    expect(errors).not.toHaveBeenCalled();
    act(() => root.unmount());
    host.remove();
});

test("cropImage cuts the part at full size or smaller, turned", async () => {
    const src = picture();
    const pixels = async (
        blob: Blob,
    ): Promise<{ size: number[]; first: number[] }> => {
        const image = await createImageBitmap(blob);
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext("2d") as OffscreenCanvasRenderingContext2D;
        context.drawImage(image, 0, 0);

        return {
            size: [image.width, image.height],
            first: [...context.getImageData(2, 2, 1, 1).data],
        };
    };
    const right = { x: 0.5, y: 0, width: 0.5, height: 1 };

    expect(await pixels(await cropImage({ src, crop: right }))).toEqual({
        size: [200, 200],
        first: [0, 0, 255, 255],
    });
    const small = await cropImage({ src, crop: right, width: 50 });
    expect((await pixels(small)).size).toEqual([50, 50]);
    const turned = await cropImage({
        src,
        crop: { x: 0, y: 0.5, width: 1, height: 0.5 },
        rotation: 90,
        width: 9999,
        type: "image/jpeg",
        quality: 0.9,
    });
    expect(turned.type).toBe("image/jpeg");
    expect((await pixels(turned)).size).toEqual([200, 200]);
    expect((await pixels(turned)).first[2]).toBeGreaterThan(200);
    await expect(cropImage({ crop: right })).rejects.toThrow("needs");
});

test("two fingers zoom, other buttons and a plain wheel do nothing, and a new picture starts over", async () => {
    const onCropChange = vi.fn();
    const onZoomChange = vi.fn();
    const ref = vi.fn();
    const tree = (src: string): React.ReactElement => (
        <ImageCropper
            src={src}
            alt="Colors"
            style={{ width: 400 }}
            onCropChange={onCropChange}
            onZoomChange={onZoomChange}
        >
            <ImageCropperArea ref={ref} />
        </ImageCropper>
    );
    const { redraw } = mount(tree(picture()));
    await loaded();
    const area = document.querySelector("[data-slot=image-cropper-area]") as HTMLElement;
    area.setPointerCapture = () => {};
    const send = (
        type: string,
        pointerId: number,
        clientX: number,
        button = 0,
    ): void => {
        act(() => {
            area.dispatchEvent(
                new PointerEvent(type, {
                    bubbles: true,
                    pointerId,
                    button,
                    clientX,
                    clientY: 50,
                }),
            );
        });
    };

    send("pointerdown", 1, 100, 2);
    send("pointermove", 1, 200);
    act(() => {
        area.dispatchEvent(new WheelEvent("wheel", { deltaY: -100 }));
    });
    expect(onZoomChange).not.toHaveBeenCalled();
    send("pointerdown", 1, 100);
    send("pointerdown", 2, 200);
    send("pointermove", 2, 300);
    expect(onZoomChange).toHaveBeenLastCalledWith(2);
    send("pointerdown", 3, 250);
    send("pointercancel", 3, 250);
    send("pointercancel", 2, 300);
    send("pointermove", 1, 150);
    send("pointercancel", 1, 150);
    expect(onZoomChange).toHaveBeenCalledTimes(1);
    expect(ref).toHaveBeenCalledWith(area);

    onCropChange.mockClear();
    const other = document.createElement("canvas");
    other.width = 100;
    other.height = 100;
    redraw(tree(other.toDataURL()));
    await vi.waitFor(() =>
        expect(lastCrop(onCropChange)).toEqual([0, 0, 1, 1]),
    );
});

test("a Part needs its root, and a crop that cannot be written is an error", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderToString(<ImageCropperArea />)).toThrow("ImageCropperArea must be inside an ImageCropper.");
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((done) =>
        done(null),
    );
    const image = new Image();
    image.src = picture();
    await image.decode();
    await expect(
        cropImage({ image, crop: { x: 0, y: 0, width: 1, height: 1 } }),
    ).rejects.toThrow("not made");
    vi.restoreAllMocks();
});

test("the keys move the window over the whole picture when it is zoomed", async () => {
    const onCropChange = vi.fn();
    mount(<Cropper defaultZoom={2} onCropChange={onCropChange} />);
    await loaded();
    await vi.waitFor(() => expect(onCropChange).toHaveBeenCalled());
    const [before = 0] = lastCrop(onCropChange);

    windowOf().focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");

    expect(lastCrop(onCropChange)[0]).toBeCloseTo(before + 0.01);
});

test("a new picture starts over, and tells its window", async () => {
    const onCropChange = vi.fn();
    const onZoomChange = vi.fn();
    const props = { onCropChange, onZoomChange, defaultRotation: 90 };
    const { redraw } = mount(<Cropper {...props} />);
    await loaded();
    await vi.waitFor(() => expect(onCropChange).toHaveBeenCalledTimes(1));
    (
        page.getByRole("slider", { name: "Zoom" }).element() as HTMLElement
    ).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onZoomChange).toHaveBeenCalled();
    onCropChange.mockClear();

    redraw(<Cropper {...props} src={`${picture()}#2`} />);

    await vi.waitFor(() => expect(onZoomChange).toHaveBeenLastCalledWith(1));
    expect(onCropChange.mock.lastCall?.[1]).toMatchObject({
        zoom: 1,
        rotation: 90,
    });
});

test("a form reset starts over, but not what the parent holds", async () => {
    const onZoomChange = vi.fn();
    const onHeld = vi.fn();
    const { host } = mount(
        <>
            <form>
                <Cropper onZoomChange={onZoomChange} />
            </form>
            <form>
                <Cropper zoom={2} onZoomChange={onHeld} />
            </form>
        </>,
    );
    const [own, held] = [...host.querySelectorAll("form")] as [
        HTMLFormElement,
        HTMLFormElement,
    ];
    const zoom = page
        .getByRole("slider", { name: "Zoom" })
        .first()
        .element() as HTMLElement;
    await vi.waitFor(() => {
        expect(zoom.getAttribute("aria-disabled")).not.toBe("true");
    });
    zoom.focus();
    await userEvent.keyboard("{End}");
    expect(onZoomChange).toHaveBeenLastCalledWith(expect.any(Number));
    expect(onZoomChange).not.toHaveBeenLastCalledWith(1);

    await act(() => {
        own.reset();
        held.reset();
    });

    await vi.waitFor(() => {
        expect(onZoomChange).toHaveBeenLastCalledWith(1);
    });
    expect(onHeld).not.toHaveBeenCalled();
});

test("a form reset takes back the parts the parent does not hold", async () => {
    const onZoomChange = vi.fn();
    const onCropChange = vi.fn();
    const start = { x: 0.2, y: 0.2, width: 0.5, height: 0.5 };
    const { host } = mount(
        <form>
            <Cropper
                name="crop"
                zoom={1.5}
                onZoomChange={onZoomChange}
                onCropChange={onCropChange}
                defaultCrop={start}
                defaultRotation={5}
            />
        </form>,
    );
    await loaded();
    const kept = (): unknown =>
        JSON.parse(
            host.querySelector<HTMLInputElement>("[name=crop]")?.value ?? "",
        );
    windowOf().focus();
    await userEvent.keyboard("{ArrowRight}");
    const rotation = page.getByRole("slider", { name: "Rotation" }).element();
    (rotation as HTMLElement).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(kept()).toMatchObject({ rotation: 6 });
    expect(kept()).not.toMatchObject({ x: start.x });

    act(() => host.querySelector("form")?.reset());

    await vi.waitFor(() => {
        expect(kept()).toEqual({ ...start, rotation: 5 });
    });
    expect(lastCrop(onCropChange)).toEqual([0.2, 0.2, 0.5, 0.5]);
    expect(onZoomChange).not.toHaveBeenCalled();
});

test("a form reset takes back the zoom under a crop and a turn of the parent", async () => {
    const onRotationChange = vi.fn();
    const crop = { x: 0.1, y: 0.1, width: 0.2, height: 0.2 };
    const { host } = mount(
        <form>
            <Cropper
                name="crop"
                crop={crop}
                rotation={5}
                onRotationChange={onRotationChange}
            />
        </form>,
    );
    await loaded();
    const zoom = page
        .getByRole("slider", { name: "Zoom" })
        .element() as HTMLInputElement;
    zoom.focus();
    await userEvent.keyboard("{End}");
    expect(zoom.value).toBe("3");

    act(() => host.querySelector("form")?.reset());

    await vi.waitFor(() => {
        expect(zoom.getAttribute("aria-valuetext")).toBe("100%");
    });
    expect(
        JSON.parse(
            host.querySelector<HTMLInputElement>("[name=crop]")?.value ?? "",
        ),
    ).toEqual({ ...crop, rotation: 5 });
    expect(onRotationChange).not.toHaveBeenCalled();
});

test("a zoom and a reset before the picture is there tell no crop", async () => {
    const onCropChange = vi.fn();
    const onZoomChange = vi.fn();
    mount(
        <ImageCropper
            src=""
            alt="Colors"
            onCropChange={onCropChange}
            onZoomChange={onZoomChange}
        >
            <ImageCropperZoom />
            <ImageCropperReset />
        </ImageCropper>,
    );
    const zoom = page.getByRole("slider", { name: "Zoom" }).element();
    (zoom as HTMLElement).focus();
    await userEvent.keyboard("{End}");
    expect(onZoomChange).toHaveBeenLastCalledWith(3);
    await userEvent.click(page.getByRole("button", { name: "Reset" }));

    expect(onCropChange).not.toHaveBeenCalled();
});

test("reset tells a parent that holds the crop the one it started with", async () => {
    const onCropChange = vi.fn();
    mount(
        <Cropper
            aspect={1}
            crop={{ x: 0.4, y: 0, width: 0.5, height: 1 }}
            onCropChange={onCropChange}
        />,
    );
    await vi.waitFor(() => expect(onCropChange).toHaveBeenCalled());
    await userEvent.click(page.getByRole("button", { name: "Reset" }));

    expect(lastCrop(onCropChange)).toEqual([0.25, 0, 0.5, 1]);
});

test("the next picture starts with its own part", async () => {
    const parts = [
        { x: 0.1, y: 0.1, width: 0.5, height: 0.5 },
        { x: 0.5, y: 0.1, width: 0.2, height: 0.2 },
    ] as const;
    const tree = (at: 0 | 1): React.ReactElement => (
        <Cropper
            src={`${picture()}#${String(at)}`}
            defaultCrop={parts[at]}
            name="crop"
        />
    );
    const { host, redraw } = mount(tree(0));
    await loaded();
    const kept = (): unknown =>
        JSON.parse(
            host.querySelector<HTMLInputElement>("[name=crop]")?.value ?? "",
        );
    expect(kept()).toEqual({ ...parts[0], rotation: 0 });

    redraw(tree(1));
    await loaded();
    expect(kept()).toEqual({ ...parts[1], rotation: 0 });
});

test("the narrowest window the Definition allows is drawn", async () => {
    const { min } = imageCropperProps.aspect;
    mount(<Cropper aspect={min} />);
    await loaded();

    expect(windowOf().getBoundingClientRect().width).toBeGreaterThan(0);
});

test("the area says its own words, and without `grid` has no lines", async () => {
    const labels = {
        window: "Cadre",
        hint: "Les flèches le déplacent.",
        value: (...sides: number[]) => `Place ${sides.join(" ")}`,
    };
    const { host } = mount(
        <ImageCropper
            src={picture()}
            alt="Colors"
            style={{ width: 400 }}
            defaultCrop={{ x: 0.1, y: 0.2, width: 0.5, height: 0.6 }}
            grid={false}
        >
            <ImageCropperArea labels={labels} />
        </ImageCropper>,
    );
    const named = page.getByRole("group", { name: "Cadre" });
    await expect.element(named).toBeInTheDocument();
    const frame = named.element() as HTMLElement;

    expect(frame.getAttribute("aria-description")).toBe(labels.hint);
    expect(host.querySelector("[data-slot=image-cropper-grid]")).toBeNull();
    frame.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(
        host.querySelector("[data-slot=image-cropper-status]")?.textContent,
    ).toBe("Place 11 20 50 60");
});

test("a zoom of the parent tells a crop only when the part changes", async () => {
    const onCropChange = vi.fn();
    const src = picture();
    const at = (zoom: number): React.ReactElement => (
        <Cropper
            src={src}
            zoom={zoom}
            defaultCrop={{ x: 0.25, y: 0.25, width: 0.5, height: 0.5 }}
            onCropChange={onCropChange}
        />
    );
    const { redraw } = mount(at(1));
    await loaded();
    await vi.waitFor(() => expect(onCropChange).toHaveBeenCalledTimes(1));

    redraw(at(1.5));
    expect(onCropChange).toHaveBeenCalledTimes(1);

    redraw(at(3));
    expect(onCropChange).toHaveBeenCalledTimes(2);
    expect(lastCrop(onCropChange)[2]).toBe(0.333);
});

test("a parent that did not take a move hears the same move again", async () => {
    const onCropChange = vi.fn();
    mount(
        <Cropper
            crop={{ x: 0.1, y: 0.1, width: 0.5, height: 0.5 }}
            onCropChange={onCropChange}
        />,
    );
    await loaded();
    await vi.waitFor(() => expect(onCropChange).toHaveBeenCalledOnce());
    windowOf().focus();

    await userEvent.keyboard("{ArrowRight}{ArrowRight}");

    expect(onCropChange).toHaveBeenCalledTimes(3);
    expect(lastCrop(onCropChange)).toEqual([0.11, 0.1, 0.5, 0.5]);
});

test("in right to left the picture and the keys are not mirrored, and the preview has the shape of the window", async () => {
    const onCropChange = vi.fn();
    const { host } = mount(
        <div dir="rtl">
            <Cropper
                defaultCrop={{ x: 0.1, y: 0.1, width: 0.5, height: 0.5 }}
                onCropChange={onCropChange}
            />
        </div>,
    );
    await loaded();
    windowOf().focus();
    await userEvent.keyboard("{ArrowRight}");

    expect(lastCrop(onCropChange)).toEqual([0.11, 0.1, 0.5, 0.5]);
    for (const part of ["area", "preview"]) {
        const box = host.querySelector(
            `[data-slot=image-cropper-${part}]`,
        ) as HTMLElement;
        expect(getComputedStyle(box).direction).toBe("ltr");
        expect(Number.parseFloat(box.style.aspectRatio)).toBeCloseTo(2);
    }
});
