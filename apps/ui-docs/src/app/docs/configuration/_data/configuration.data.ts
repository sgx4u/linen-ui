/** The file `init` writes in a Next.js app. */
export const configurationData = `{
    "$schema": "https://registry.linen-ui.com/linen-config.schema.json",
    "framework": "next",
    "typescript": true,
    "components": "src/components/ui",
    "alias": "@/components/ui",
    "css": "src/app/globals.css",
    "registry": "https://registry.linen-ui.com",
    "installed": {}
}`;

/** What `add button` records in the file. */
export const installedData = `"installed": {
    "button": {
        "version": "1.2.0",
        "hash": "e9c1bf14d38b...",
        "nodes": [
            {
                "type": "Button",
                "definition": "buttonDefinition",
                "definitionFile": "button-definition"
            }
        ],
        "needs": []
    }
}`;

/** The file `init --package` writes in a shared package. */
export const sharedPackageData = `{
    "$schema": "https://registry.linen-ui.com/linen-config.schema.json",
    "framework": "package",
    "typescript": true,
    "components": "src/components/ui",
    "alias": "..",
    "registry": "https://registry.linen-ui.com",
    "installed": {}
}`;

/** The file `init --shared` writes in an app of that monorepo. */
export const sharedAppData = `{
    "$schema": "https://registry.linen-ui.com/linen-config.schema.json",
    "framework": "next",
    "typescript": true,
    "shared": "../../packages/ui",
    "css": "src/app/globals.css",
    "registry": "https://registry.linen-ui.com",
    "installed": {}
}`;
