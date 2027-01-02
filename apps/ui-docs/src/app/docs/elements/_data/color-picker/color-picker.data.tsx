import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the ColorPicker. */
const element: DocsElementType = {
    demo: {
        file: "ColorPickerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "ColorPickerVariantsDemo.tsx",
        },
        {
            title: "Theme color",
            file: "ColorPickerThemeDemo.tsx",
        },
        {
            title: "Only a swatch",
            file: "ColorPickerSwatchDemo.tsx",
        },
        {
            title: "Over a picture",
            file: "ColorPickerPictureDemo.tsx",
        },
        {
            title: "Disabled",
            file: "ColorPickerDisabledDemo.tsx",
        },
    ],
    modules: [
        {
            title: "ColorPicker Module",
            file: "ColorPickerModuleDemo.tsx",
        },
        {
            title: "GradientPicker Module",
            file: "GradientPickerModuleDemo.tsx",
        },
    ],
    api: [
        "ColorPicker",
        "ColorArea",
        "ColorPickerFields",
        "ColorPickerMode",
        "ColorPickerGradientBar",
        "ColorPickerArea",
        "ColorPickerHue",
        "ColorPickerAlpha",
        "ColorPickerFormat",
        "ColorPickerSwatches",
        "ColorPickerGradientFields",
        "ColorFields",
        "ColorSwatch",
        "ColorPickerTrigger",
        "ColorPickerContent",
        "ColorSlider",
        "GradientBar",
        "GradientPicker",
        "GradientPickerPreview",
        "GradientPickerType",
        "GradientPickerAngle",
        "GradientPickerStop",
        "GradientPickerStops",
        "GradientPickerAdd",
        "ColorPickerModule",
        "GradientPickerModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Color Picker element.",
        },
    ],
};

export default element;
