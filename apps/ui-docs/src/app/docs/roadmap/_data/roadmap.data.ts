import type { ElementInfoType } from "../../_data/elements.data";

type RoadmapItemType = {
    feature: string;
    /** What it is for, in one sentence. */
    description?: string;
};

type RoadmapElementType = RoadmapItemType & {
    /** The group of the Components page it belongs to. */
    category: ElementInfoType["category"];
    description: string;
};

/** The elements, modules and additions that may come later. */
export const roadmapFeaturesData: Array<RoadmapElementType> = [
    // AI
    {
        feature: "Markdown",
        category: "AI",
        description: "Draws a reply with headings, lists, tables and code while it is still being written.",
    },
    {
        feature: "Artifact Panel",
        category: "AI",
        description: "A panel beside the chat for the page, document or code an agent makes, with its versions, copy and download.",
    },
    {
        feature: "Voice Input",
        category: "AI",
        description: "Records speech with a live sound wave, and shows the words as they are heard.",
    },
    {
        feature: "Response Compare",
        category: "AI",
        description: "Two or more replies side by side, to choose the better one.",
    },
    {
        feature: "Web Preview",
        category: "AI",
        description: "A page an agent made, in a frame with an address bar, reload and screen sizes.",
    },
    {
        feature: "Answer Versions",
        category: "AI",
        description: "Arrows on a message to step through the replies that were written again, such as 2 of 3.",
    },
    {
        feature: "Feedback Bar",
        category: "AI",
        description: "Thumbs up or down for a reply, with room for a reason.",
    },
    // Layout
    {
        feature: "Dashboard Grid",
        category: "Layout",
        description: "Cards that people can move, resize, add and remove to make their own dashboard.",
    },
    // Forms
    {
        feature: "Rich Text Editor",
        category: "Forms",
        description: "Writes formatted text with headings, lists, links and images, from a toolbar or shortcuts.",
    },
    {
        feature: "Inline Edit",
        category: "Forms",
        description: "A text that becomes a field when it is pressed, to change it in place.",
    },
    {
        feature: "Filter Builder",
        category: "Forms",
        description: "Builds a filter from fields, conditions and and/or groups, for tables and search pages.",
    },
    {
        feature: "Cascader",
        category: "Forms",
        description: "Picks a value through levels, such as a country, then a state, then a city.",
    },
    {
        feature: "Checkbox Group",
        category: "Forms",
        description: "Several checkboxes that answer one question, also as cards with a title and a description.",
    },
    {
        feature: "Permission Matrix",
        category: "Forms",
        description: "Roles against permissions, with a checkbox for each pair.",
    },
    // Date and time
    {
        feature: "Booking Slots",
        category: "Date and time",
        description: "The free times of a day to choose from, shown in the time zone of the visitor.",
    },
    {
        feature: "Repeat Picker",
        category: "Date and time",
        description: "Sets how often something happens, such as every second Monday until June, and gives it as a cron or calendar rule.",
    },
    {
        feature: "Period Picker",
        category: "Date and time",
        description: "Picks a whole week, month, quarter or year instead of a day, for reports and billing.",
    },
    // Navigation
    {
        feature: "Bottom Navigation",
        category: "Navigation",
        description: "The main pages of an app in a bar at the bottom of a phone.",
    },
    {
        feature: "Dock",
        category: "Navigation",
        description: "A row of app icons that grow as the pointer comes near.",
    },
    {
        feature: "Scroll Progress",
        category: "Navigation",
        description: "A thin bar that shows how much of the page has been read.",
    },
    // Overlays
    {
        feature: "Notification Center",
        category: "Overlays",
        description: "A bell with a count, and a panel of messages that are read, unread or grouped by day.",
    },
    {
        feature: "Cookie Consent",
        category: "Overlays",
        description: "Asks which cookies are allowed, and lets the visitor change the answer later.",
    },
    // Data and media
    {
        feature: "Gantt Chart",
        category: "Data and media",
        description: "The tasks of a project on a time line, with what each one waits for.",
    },
    {
        feature: "Flow Canvas",
        category: "Data and media",
        description: "Boxes joined by lines on a board that moves and zooms, for workflows and agent plans.",
    },
    {
        feature: "Spreadsheet",
        category: "Data and media",
        description: "A grid of cells to edit, copy, paste and fill, with the keys of a spreadsheet.",
    },
    {
        feature: "Comment Thread",
        category: "Data and media",
        description: "Comments with replies, mentions, reactions, editing and a mark for solved ones.",
    },
    {
        feature: "Audio Wave",
        category: "Data and media",
        description: "Shows a live or recorded sound as a wave to jump through, for podcasts, voice notes and agent replies.",
    },
    {
        feature: "Data Table Editing",
        category: "Data and media",
        description: "Cells to edit in place, rows that open for details or child rows, and columns to resize.",
    },
    {
        feature: "Bar List",
        category: "Data and media",
        description: "Ranked rows with a bar behind each one, such as the most visited pages.",
    },
    {
        feature: "More Charts",
        category: "Data and media",
        description: "Scatter and funnel charts, and bars and lines in one chart.",
    },
    {
        feature: "Org Chart",
        category: "Data and media",
        description: "People or teams as a tree joined by lines.",
    },
    {
        feature: "Pricing Table",
        category: "Data and media",
        description: "The plans of a product side by side, with monthly and yearly prices and what each plan has.",
    },
    {
        feature: "Map",
        category: "Data and media",
        description: "A map to move and zoom, with markers for places.",
    },
    {
        feature: "PDF Viewer",
        category: "Data and media",
        description: "The pages of a PDF, with zoom, search and small pictures of each page.",
    },
    {
        feature: "Device Frame",
        category: "Data and media",
        description: "A browser, phone or laptop drawn around a picture or a page.",
    },
    {
        feature: "Image Lens",
        category: "Data and media",
        description: "Makes the part of a picture under the pointer larger.",
    },
    {
        feature: "Text Effects",
        category: "Data and media",
        description: "Words with a moving gradient, and letters that scramble before they settle.",
    },
    {
        feature: "Background Effects",
        category: "Data and media",
        description: "Particles behind a section.",
    },
    // Feedback
    {
        feature: "Announcement Bar",
        category: "Feedback",
        description: "A line at the top of the site for news, which stays closed once it is dismissed.",
    },
    {
        feature: "Unsaved Changes Bar",
        category: "Feedback",
        description: "Appears when a form has changed, with buttons to save the changes or undo them.",
    },
    {
        feature: "Meter",
        category: "Feedback",
        description: "A bar split into colored parts, such as storage by file type, or a half circle gauge.",
    },
    {
        feature: "Status Tracker",
        category: "Feedback",
        description: "A row of small colored blocks, such as 90 days of uptime.",
    },
];

/** The bugs that are known and not fixed yet. */
export const roadmapBugsData: Array<RoadmapItemType> = [];
