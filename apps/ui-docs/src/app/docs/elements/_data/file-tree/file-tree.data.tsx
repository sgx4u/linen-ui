import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the FileTree. */
const element: DocsElementType = {
    demo: {
        file: "FileTreeDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Changed files",
            file: "FileTreeChangedDemo.tsx",
        },
        {
            title: "What a command adds",
            file: "FileTreeAddDemo.tsx",
        },
        {
            title: "With a preview",
            file: "FileTreePreviewDemo.tsx",
        },
        {
            title: "Search",
            file: "FileTreeSearchDemo.tsx",
        },
        {
            title: "Open folders",
            file: "FileTreeOpenDemo.tsx",
        },
        {
            title: "Single folders joined",
            file: "FileTreeJoinedDemo.tsx",
        },
    ],
    modules: [],
    api: ["FileTree"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the File Tree module.",
        },
    ],
};

export default element;
