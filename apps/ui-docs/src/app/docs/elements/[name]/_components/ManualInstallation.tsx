import { Fragment, type JSX } from "react";

import { findElement } from "@/app/docs/_data/elements.data";
import { getInstallCommands } from "@/app/docs/_utils/package-commands.util";
import { URLS } from "@/constants/url.constant";

import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { ManualFiles } from "./ManualFiles";

type ManualInstallationPropsType = {
    /** The packages to install. */
    packages: Array<string>;
    /** The files to copy, by their place in the app. */
    files: Array<{ path: string; code: string }>;
    /** The other elements to copy the same way. */
    needs: Array<string>;
};

/** Renders the packages to install and the files to copy for an element. */
export function ManualInstallation({
    packages,
    files,
    needs,
}: ManualInstallationPropsType): JSX.Element {
    return (
        <>
            <SiteText className="mbs-3 font-medium">
                Install following dependencies:
            </SiteText>
            <CommandTabs
                label="Command that installs the packages"
                commands={getInstallCommands(packages)}
            />

            <SiteText className="mbs-6 font-medium">
                Copy and paste the following code into your project.
            </SiteText>
            {needs.length > 0 && (
                <SiteText>
                    It is built on{" "}
                    {needs.map((name, index) => (
                        <Fragment key={name}>
                            {index > 0 && ", "}
                            <SiteLink
                                href={`${URLS.DOCS}/elements/${name}`}
                                className="inline text-secondary-dark"
                            >
                                {findElement(name)?.title ?? name}
                            </SiteLink>
                        </Fragment>
                    ))}
                    , so copy {needs.length === 1 ? "that" : "those"} too.
                </SiteText>
            )}

            <ManualFiles files={files} />
        </>
    );
}
