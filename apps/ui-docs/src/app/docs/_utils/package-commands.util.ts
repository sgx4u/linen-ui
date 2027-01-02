/** The same command of `linen-ui` for each package manager. */
export function getLibraryCommands(command: string): Record<string, string> {
    return {
        pnpm: `pnpm dlx linen-ui@latest ${command}`,
        npm: `npx linen-ui@latest ${command}`,
        yarn: `yarn dlx linen-ui@latest ${command}`,
        bun: `bunx linen-ui@latest ${command}`,
    };
}

/** The command of each package manager that adds packages to an app. */
export function getInstallCommands(
    packages: Array<string>,
): Record<string, string> {
    const names = packages.join(" ");

    return {
        pnpm: `pnpm add ${names}`,
        npm: `npm install ${names}`,
        yarn: `yarn add ${names}`,
        bun: `bun add ${names}`,
    };
}
