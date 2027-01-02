import type { JSX } from "react";

import { MentionModule } from "@/components/ui/mention-module";

const roles = ["Theme Designer", "Docs Writer", "Page Builder"];

export function MentionModuleDemo(): JSX.Element {
    return (
        <div className="w-full max-w-lg">
            <MentionModule
                label="Comment on the Styling page"
                placeholder="Type @ to mention a role"
                rows={3}
                options={roles}
            />
        </div>
    );
}
