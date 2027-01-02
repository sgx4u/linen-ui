import "server-only";

type ReleaseType = {
    version: string;
    date: string;
    highlights: Array<{ label: string; values: Array<string> }>;
};

/** Every version, the latest first. Add a version when its changes are ready. */
export const releaseData: Array<ReleaseType> = [
    {
        version: "1.2.0",
        date: "January 3, 2027",
        highlights: [
            {
                label: "Added",
                values: [
                    'The first release of "linen-ui": a framework-free core for people and AI agents.',
                    "Commands: init, add, list, diff, update, remove, doctor, search, docs, theme, mcp, with support for a shared package of a monorepo.",
                    "Theme Builder: presets, your own colors, corners and font, written by one command.",
                    "AI tools: an MCP server, a Markdown version of every guide and component, and llms.txt.",
                    "Elements: accordion, action-dial, alert, aspect-ratio, attachment, auto-complete, auto-scroller, avatar, backdrop, background, badge, breadcrumb, button, button-group, calendar, card, carousel, chart, checkbox, click-away-listener, code-block, code-diff, collapsible, color-picker, command, compare-slider, container, context-menu, conversation-marker, data-table, date-time-picker, description-list, dialog, direction-provider, drawer, dropdown-menu, dual-listbox, emoji-picker, empty, event-calendar, field, file-input, floating-action-button, floating-window, focus-trap, form, gallery, grid, highlight, hover-card, icon, image, image-cropper, indicators, input, input-group, input-otp, keyboard-shortcut, label, link, list, loader, marquee, media-player, mention, menubar, message, navigation-menu, number-ticker, overflow-list, pagination, popover, portal, progress, qr-code, radio, radio-group, rating, relative-time, resizable, reveal, scroll-area, scroll-hint, select, selection-area, separator, sheet, signature-pad, skeleton, slider, slot, smooth-scroll, sortable, stack, stats, stepper, sticky-box, switch, table, table-of-contents, tabs, text, text-animate, text-format, textarea, time-picker, timeline, timer, toast, toggle, toggle-group, toolbar, tooltip, tour, trace, tree-view, typeset, virtualizer, visually-hidden.",
                    "Modules: accordion-module, action-bar, action-dial-module, agent, alert-module, attachment-module, auto-complete-module, avatar-module, breadcrumb-module, button-module, calendar-module, card-module, carousel-module, chat, checkpoint, code-block-module, collapsible-module, color-picker-module, command-module, compare-slider-module, context-menu-module, conversation-marker-module, data-table-module, date-time-picker-module, description-list-module, dialog-module, drawer-module, dropdown-menu-module, dual-listbox-module, emoji-picker-module, empty-module, event-calendar-module, field-module, file-input-module, file-tree, floating-window-module, gallery-module, heatmap-module, hover-card-module, image-cropper-module, inline-citation, input-group-module, json-viewer, kanban, liquid-heart, mask-input, mention-module, menubar-module, message-module, navigation-menu-module, number-input, overflow-list-module, pagination-module, password-input, phone-input, popover-module, prompt-input, questionnaire, resizable-module, search-expand, select-module, selection-area-module, sheet-module, show-more, sidebar, signature-pad-module, sortable-module, stats-module, stepper-module, table-module, table-of-contents-module, tabs-module, tags-input, time-picker-module, timeline-module, toast-module, tooltip-module, tour-module, trace-module, tree-select, tree-view-module, virtualizer-module.",
                ],
            },
        ],
    },
];
