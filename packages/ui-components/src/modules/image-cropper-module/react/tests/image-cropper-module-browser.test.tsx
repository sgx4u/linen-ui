import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import {
    ImageCropperModule,
    type ImageCropperModulePropsType,
} from "../image-cropper-module.js";

/** A picture of one pixel by one. */
const src = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/** Draws one, and gives the names and words of its controls. */
async function namesWith(
    labels?: ImageCropperModulePropsType["labels"],
): Promise<readonly (string | null | undefined)[]> {
    const { host } = mount(
        <ImageCropperModule
            src={src}
            alt="Dot"
            style={{ width: 200 }}
            labels={labels}
        />,
    );
    const area = (): Element | null =>
        host.querySelector("[data-slot=image-cropper-area] [role=group]");
    await vi.waitFor(() => {
        expect(area()).not.toBeNull();
    });
    const reset = host.querySelector("[data-slot=image-cropper-reset]");
    expect(reset?.querySelector("svg")).not.toBeNull();

    return [
        area()?.getAttribute("aria-label"),
        ...["zoom", "rotation"].map(
            (part) =>
                host.querySelector(`[data-slot=image-cropper-${part}]`)
                    ?.outerHTML,
        ),
        reset?.textContent,
    ];
}

test("its controls are named in English", async () => {
    const [area, zoom, rotation, reset] = await namesWith();

    expect(area).toBe("Crop window");
    expect(zoom).toContain('"Zoom"');
    expect(rotation).toContain('"Rotation"');
    expect(reset).toBe("Reset");
});

test("every word can be given", async () => {
    const [area, zoom, rotation, reset] = await namesWith({
        window: "Cadre",
        zoom: "Agrandir",
        rotation: "Tourner",
        reset: "Recommencer",
    });

    expect(area).toBe("Cadre");
    expect(zoom).toContain('"Agrandir"');
    expect(rotation).toContain('"Tourner"');
    expect(reset).toBe("Recommencer");
});
