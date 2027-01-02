import type { JSX } from "react";

import { KanbanModule } from "@/components/ui/kanban";

export function KanbanModuleDemo(): JSX.Element {
    return (
        <KanbanModule
            label="First release"
            columns={["To do", "In progress", "Done"]}
            cards={[
                "Write the home page",
                "Check the dark theme",
                "Change the colors",
                "Add the Button and the Card",
                "Run the init command",
            ]}
            cardColumns={[
                "To do",
                "To do",
                "In progress",
                "In progress",
                "Done",
            ]}
        />
    );
}
