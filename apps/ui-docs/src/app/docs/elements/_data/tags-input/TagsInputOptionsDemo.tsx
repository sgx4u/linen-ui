import type { ReactElement } from "react";

import { TagsInput } from "@/components/ui/tags-input";

/** Only the roles of the list can be chosen. */
export function TagsInputOptionsDemo(): ReactElement {
    return (
        <div className="w-full max-w-sm">
            <TagsInput
                label="Who can edit"
                options={[
                    "Theme Designer",
                    "Docs Writer",
                    "Page Builder",
                    "Code Reviewer",
                ]}
                onlyOptions
                defaultValue={["Docs Writer"]}
                placeholder="Choose a role"
            />
        </div>
    );
}
