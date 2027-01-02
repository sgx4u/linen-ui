import type { JSX } from "react";

import { IMAGES } from "@/constants/image.constant";

import { MessageModule } from "@/components/ui/message-module";

export function MessageModuleDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-lg flex-col gap-4">
            <MessageModule
                name="Page Builder"
                src={IMAGES.USER[3]}
                variant="tinted"
                text="Is the release ready?"
                footer="4:20 PM"
            />
            <MessageModule
                align="end"
                name="You"
                src={IMAGES.USER[0]}
                text="Yes, it goes out today."
                footer="4:22 PM"
            />
        </div>
    );
}
