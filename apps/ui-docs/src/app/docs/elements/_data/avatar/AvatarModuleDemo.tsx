import type { JSX } from "react";
import { BotIcon } from "lucide-react";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { AvatarModule } from "@/components/ui/avatar-module";

export function AvatarModuleDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-4">
            <AvatarModule name="Page Builder" src={IMAGES.USER[2]} size="lg" />
            <AvatarModule name="Code Reviewer" size="lg" />
            <AvatarModule
                name="SGX4U Agent"
                size="lg"
                colors={["bg-primary"]}
                fallback={<BotIcon className="size-6" aria-hidden="true" />}
            />
            <AvatarModule
                name="Docs website"
                src={`${URLS.IMAGE_URLS.NATURE}/102.webp`}
                size="lg"
                radius="xl"
            />
        </div>
    );
}
