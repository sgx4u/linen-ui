/** What sets the MCP server up in each AI coding tool. */
export const MCP_FILES = [
    {
        name: "Claude Code",
        language: "bash",
        code: "claude mcp add linen-ui -- npx -y linen-ui@latest mcp",
    },
    {
        name: "Cursor",
        language: "json",
        code: `{
    "mcpServers": {
        "linen-ui": {
            "command": "npx",
            "args": ["-y", "linen-ui@latest", "mcp"]
        }
    }
}`,
    },
    {
        name: "VS Code",
        language: "json",
        code: `{
    "servers": {
        "linen-ui": {
            "command": "npx",
            "args": ["-y", "linen-ui@latest", "mcp"]
        }
    }
}`,
    },
    {
        name: "Codex",
        language: "toml",
        code: `[mcp_servers.linen-ui]
command = "npx"
args = ["-y", "linen-ui@latest", "mcp"]`,
    },
];

/** The tools of the MCP server. */
export const MCP_TOOLS = [
    {
        name: "search_components",
        description: "Finds components by name, or by what they do.",
    },
    {
        name: "component_docs",
        description: "Gives the props, the parts and an example, for the version your project has.",
    },
    {
        name: "list_components",
        description: "Lists every component, and which ones you have.",
    },
    {
        name: "add_components",
        description: "Copies components into your project. It keeps the ones that are there.",
    },
    {
        name: "set_theme",
        description: "Puts a theme from the Theme Builder into your project.",
    },
    {
        name: "check_app",
        description: "Checks your setup for problems. It changes nothing.",
    },
];
