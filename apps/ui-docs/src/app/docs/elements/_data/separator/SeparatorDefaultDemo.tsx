import type { JSX } from "react";
import Link from "next/link";

import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

export function SeparatorDefaultDemo(): JSX.Element {
    return (
        <div className="w-full max-w-sm space-y-3 text-sm">
            <div>
                <p className="text-lg leading-6 font-semibold">Linen UI</p>
                <Text variant="small">
                    Components you add to your own project and change as you
                    like.
                </Text>
            </div>
            <Separator />
            <nav aria-label="Docs" className="flex items-center gap-2">
                <Link href="/docs/components" className="hover:underline">
                    Components
                </Link>
                <Separator orientation="vertical" decorative />
                <Link href="/docs/styling" className="hover:underline">
                    Styling
                </Link>
                <Separator orientation="vertical" decorative />
                <Link href="/docs/releases" className="hover:underline">
                    Releases
                </Link>
            </nav>
        </div>
    );
}
