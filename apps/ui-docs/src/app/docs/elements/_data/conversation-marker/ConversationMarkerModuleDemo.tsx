import type { JSX } from "react";

import { ConversationMarkerModule } from "@/components/ui/conversation-marker-module";

export function ConversationMarkerModuleDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <ConversationMarkerModule variant="divider" text="Today" />
            <ConversationMarkerModule text="Page Builder started a call" />
            <ConversationMarkerModule
                variant="row"
                text="The call ended after 12 minutes"
            />
        </div>
    );
}
