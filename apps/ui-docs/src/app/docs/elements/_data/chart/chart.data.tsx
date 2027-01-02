import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Chart. */
const element: DocsElementType = {
    demo: { file: "ChartDefaultDemo.tsx" },
    examples: [
        {
            title: "Area chart",
            file: "ChartAreaDemo.tsx",
        },
        {
            title: "Stacked areas",
            file: "ChartStackedAreaDemo.tsx",
        },
        {
            title: "Line chart",
            file: "ChartLineDemo.tsx",
        },
        {
            title: "Line shapes and dots",
            file: "ChartCurvesDemo.tsx",
        },
        {
            title: "Pie chart",
            file: "ChartPieDemo.tsx",
        },
        {
            title: "Donut chart",
            file: "ChartDonutDemo.tsx",
        },
        {
            title: "Bars side by side",
            file: "ChartGroupedDemo.tsx",
        },
        {
            title: "Stacked bars",
            file: "ChartStackedDemo.tsx",
        },
        {
            title: "Stacked and horizontal",
            file: "ChartStackedBarsDemo.tsx",
        },
        {
            title: "Above and below zero",
            file: "ChartNegativeDemo.tsx",
        },
        {
            title: "Horizontal bars",
            file: "ChartBarHorizontalDemo.tsx",
        },
        {
            title: "Radar chart",
            file: "ChartRadarDemo.tsx",
        },
        {
            title: "Radial chart",
            file: "ChartRadialDemo.tsx",
        },
        {
            title: "One series at a time",
            file: "ChartSeriesDemo.tsx",
        },
        {
            title: "Small charts",
            file: "ChartSmallDemo.tsx",
        },
        {
            title: "Tooltip",
            file: "ChartTooltipDemo.tsx",
        },
        {
            title: "Custom colors",
            file: "ChartCustomColorsDemo.tsx",
        },
        {
            title: "From a table",
            file: "ChartTableDemo.tsx",
        },
        {
            title: "Heatmap",
            file: "ChartHeatmapDemo.tsx",
        },
        {
            title: "Activity calendar",
            file: "ChartHeatmapCalendarDemo.tsx",
        },
        {
            title: "Sparklines in text",
            file: "ChartSparklineDemo.tsx",
        },
        {
            title: "Table with sparklines",
            file: "ChartSparklineTableDemo.tsx",
        },
        {
            title: "Stats with sparklines",
            file: "ChartSparklineStatsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Heatmap Module",
            file: "ChartHeatmapModuleDemo.tsx",
        },
        {
            title: "Calendar Heatmap Module",
            file: "ChartCalendarHeatmapModuleDemo.tsx",
        },
        {
            title: "Sparkline Module",
            file: "ChartSparklineModuleDemo.tsx",
        },
    ],
    api: [
        "Chart",
        "BarChart",
        "ChartAxis",
        "ChartLegend",
        "ChartFrame",
        "ChartTooltip",
        "ChartPlot",
        "LineChart",
        "AreaChart",
        "PieChart",
        "RadarChart",
        "RadialChart",
        "RoundChart",
        "Heatmap",
        "CalendarHeatmap",
        "Sparkline",
        "HeatmapModule",
        "CalendarHeatmapModule",
        "SparklineModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Chart element.",
        },
    ],
};

export default element;
