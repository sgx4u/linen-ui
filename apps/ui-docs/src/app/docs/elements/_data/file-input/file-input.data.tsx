import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the FileInput. */
const element: DocsElementType = {
    demo: {
        file: "FileInputDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Profile picture",
            file: "FileInputAvatarDemo.tsx",
        },
        {
            title: "Cover picture",
            file: "FileInputCoverDemo.tsx",
        },
        {
            title: "Validation",
            file: "FileInputValidationDemo.tsx",
        },
        {
            title: "Upload progress",
            file: "FileInputProgressDemo.tsx",
        },
        {
            title: "File list",
            file: "FileInputListDemo.tsx",
        },
        {
            title: "Small",
            file: "FileInputCompactDemo.tsx",
        },
        {
            title: "Disabled",
            file: "FileInputDisabledDemo.tsx",
        },
    ],
    modules: [
        {
            title: "File Input Module",
            file: "FileInputModuleDemo.tsx",
        },
        {
            title: "Image Input Module",
            file: "FileInputModuleCircleDemo.tsx",
        },
    ],
    api: [
        "FileInput",
        "FileInputIcon",
        "FileInputTitle",
        "FileInputDescription",
        "FileInputList",
        "FileInputItem",
        "FileInputRemove",
        "ImageInput",
        "ImageInputDropzone",
        "ImageInputPreview",
        "ImageInputRemove",
        "FileInputModule",
        "FileList",
        "ImageInputModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the File Input element.",
        },
    ],
};

export default element;
