/** The commands of the library, in the order of use, each with an example. */
export const cliCommands = [
    {
        name: "init",
        description: "Checks the project, installs the library, copies the theme into your global stylesheet and writes the configuration file.",
        usage: "init",
    },
    {
        name: "add <component...>",
        description: "Copies one or more components, with the components and packages they need. When there is a newer version, it asks if you want to upgrade first.",
        usage: "add button card",
    },
    {
        name: "list",
        description: "Displays all the available components and the state of the ones you have.",
        usage: "list",
    },
    {
        name: "diff [component...]",
        description: "Shows what the registry would change in the components you copied. Without a name, it checks all of them.",
        usage: "diff button",
    },
    {
        name: "update [component...]",
        description: "Replaces components that changed in the registry and that you did not edit. Without a name, it updates all of them. When there is a newer version, it asks if you want to upgrade first.",
        usage: "update button",
    },
    {
        name: "remove <component...>",
        description: "Deletes copied components. It stops when another component needs one, or when you edited it.",
        usage: "remove button",
    },
    {
        name: "doctor",
        description: "Checks the project, the configuration, the stylesheet and the copied components for problems. It changes nothing.",
        usage: "doctor",
    },
    {
        name: "search <words...>",
        description: "Finds components by name, or by what they do.",
        usage: "search date",
    },
    {
        name: "docs <component...>",
        description: "Shows the props, the parts and an example of components, for the version you have.",
        usage: "docs calendar",
    },
    {
        name: "theme [code]",
        description: "Puts a theme of the Theme Builder into your global stylesheet, by its code or the name of a preset. Without one, it lists the presets.",
        usage: "theme ocean",
    },
    {
        name: "mcp",
        description: "Serves the commands to an AI coding tool. The AI Tools page shows how to connect it.",
        usage: "mcp",
    },
];

/** The options of the commands: those for every command first. */
export const cliOptions = [
    {
        name: "--cwd <folder>",
        commands: "All",
        description: "Runs in this folder instead of the current one.",
    },
    {
        name: "--json",
        commands: "All but mcp",
        description: "Prints one JSON object, for scripts and AI agents.",
    },
    {
        name: "-h, --help",
        commands: "All",
        description: "Shows every command and option.",
    },
    {
        name: "-v, --version",
        commands: "All",
        description: "Shows the version.",
    },
    {
        name: "--components <folder>",
        commands: "init",
        description: 'Where components go. By default "components/ui" in your source folder.',
    },
    {
        name: "--alias <path>",
        commands: "init",
        description: 'The import path of that folder. By default it comes from the paths of "tsconfig.json".',
    },
    {
        name: "--css <file>",
        commands: "init",
        description: 'Your global stylesheet, where the theme goes. By default the first one found, such as "src/app/globals.css" or "src/index.css".',
    },
    {
        name: "--package",
        commands: "init",
        description: "Sets up a shared package of a monorepo, which holds the components.",
    },
    {
        name: "--shared <folder>",
        commands: "init",
        description: "In an app of a monorepo: the shared package that holds the components.",
    },
    {
        name: "--theme <code>",
        commands: "init",
        description: "A theme of the Theme Builder for your stylesheet, by its code or the name of a preset.",
    },
    {
        name: "--dry-run",
        commands: "add, update, remove, theme",
        description: "Shows what would be done and changes nothing.",
    },
    {
        name: "--overwrite",
        commands: "add, update, remove, theme",
        description: "Replaces a component that is already there, or replaces or removes one that you edited. For theme, it replaces a preset that you edited.",
    },
    {
        name: "--upgrade",
        commands: "add, update",
        description: "Upgrades linen-ui without asking when there is a newer version of the same major, with every component you did not edit.",
    },
    {
        name: "--no-upgrade",
        commands: "add, update",
        description: "Keeps the version you have, and does not ask.",
    },
    {
        name: "--force",
        commands: "remove",
        description: "Removes a component that another component needs.",
    },
];
