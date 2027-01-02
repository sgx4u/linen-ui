import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the EmojiPicker. */
const element: DocsElementType = {
    demo: {
        file: "EmojiPickerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "In a Popover",
            file: "EmojiPickerPopoverDemo.tsx",
        },
        {
            title: "Reactions",
            file: "EmojiPickerReactionsDemo.tsx",
        },
        {
            title: "Recent emoji",
            file: "EmojiPickerRecentDemo.tsx",
        },
        {
            title: "Search and list only",
            file: "EmojiPickerCompactDemo.tsx",
        },
        {
            title: "Skin tone",
            file: "EmojiPickerSkinToneDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Emoji Picker Module",
            file: "EmojiPickerModuleDemo.tsx",
        },
    ],
    api: [
        "EmojiPicker",
        "EmojiPickerSearch",
        "EmojiPickerGroups",
        "EmojiPickerList",
        "EmojiPickerPreview",
        "EmojiPickerModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Emoji Picker element.",
        },
    ],
};

export default element;
