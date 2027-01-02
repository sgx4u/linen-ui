import type { JSX } from "react";
import { BellIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { EmptyModule } from "@/components/ui/empty-module";

export function EmptyModuleDemo(): JSX.Element {
    return (
        <EmptyModule
            className="w-full max-w-sm rounded-xl border p-6"
            icon={<BellIcon />}
            iconProps={{
                className: "rounded-full bg-success-accent p-3 text-success-dark",
            }}
            title="You are all caught up"
            description="New messages show up here."
            actions={
                <Button asChild size="sm" variant="outline">
                    <Link href="/docs/releases">See the releases</Link>
                </Button>
            }
        />
    );
}
