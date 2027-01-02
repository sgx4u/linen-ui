import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the ImageCropper. */
const element: DocsElementType = {
    demo: {
        file: "ImageCropperDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Round avatar in a dialog",
            file: "ImageCropperAvatarDemo.tsx",
        },
        {
            title: "Ratios to choose from",
            file: "ImageCropperRatiosDemo.tsx",
        },
        {
            title: "Save the result",
            file: "ImageCropperSaveDemo.tsx",
        },
        {
            title: "Only the frame",
            file: "ImageCropperFrameDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Image Cropper Module",
            file: "ImageCropperModuleDemo.tsx",
        },
    ],
    api: [
        "ImageCropper",
        "ImageCropperArea",
        "ImageCropperZoom",
        "ImageCropperRotation",
        "ImageCropperPreview",
        "ImageCropperReset",
        "ImageCropperModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Image Cropper element.",
        },
    ],
};

export default element;
