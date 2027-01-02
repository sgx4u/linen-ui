import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the DataTable. */
const element: DocsElementType = {
    demo: {
        file: "DataTableDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Header Groups",
            file: "DataTableHeaderGroupsDemo.tsx",
        },
        {
            title: "Column Filters",
            file: "DataTableColumnFiltersDemo.tsx",
        },
        {
            title: "Table Search",
            file: "DataTableSearchDemo.tsx",
        },
        {
            title: "Column Ordering",
            file: "DataTableColumnOrderingDemo.tsx",
        },
        {
            title: "Column Pinning",
            file: "DataTableColumnPinningDemo.tsx",
        },
        {
            title: "Scroll Hint",
            file: "DataTableScrollHintDemo.tsx",
        },
        {
            title: "Column Resizing",
            file: "DataTableColumnResizingDemo.tsx",
        },
        {
            title: "Pagination",
            file: "DataTablePaginationDemo.tsx",
        },
        {
            title: "Row Pinning",
            file: "DataTableRowPinningDemo.tsx",
        },
        {
            title: "Row Selection",
            file: "DataTableRowSelectionDemo.tsx",
        },
        {
            title: "Sorting",
            file: "DataTableSortingDemo.tsx",
        },
        {
            title: "URL Filters",
            file: "DataTableUrlFiltersDemo.tsx",
        },
        {
            title: "Virtualized Rows",
            file: "DataTableRowVirtualizationDemo.tsx",
        },
        {
            title: "Infinite Scroll (Load More)",
            file: "DataTableInfiniteScrollManualDemo.tsx",
        },
        {
            title: "Infinite Scroll (Auto)",
            file: "DataTableInfiniteScrollAutoDemo.tsx",
        },
        {
            title: "Column Visibility",
            file: "DataTableColumnVisibilityDemo.tsx",
        },
        {
            title: "Custom Cells",
            file: "DataTableCustomCellsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "DataTableModule",
            file: "DataTableModuleDemo.tsx",
        },
    ],
    api: [
        "DataTable",
        "DataTableSearch",
        "DataTableFilter",
        "DataTableFilters",
        "DataTableColumns",
        "DataTablePages",
        "DataTableModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Data Table element.",
        },
    ],
};

export default element;
