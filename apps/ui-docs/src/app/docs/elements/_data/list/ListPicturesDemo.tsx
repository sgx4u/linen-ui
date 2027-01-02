import type { JSX } from "react";
import { DownloadIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { List, ListItem } from "@/components/ui/list";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { file: 49, name: "Green maple leaves", use: "Home page" },
    { file: 48, name: "Maple seedlings", use: "Get started" },
    { file: 66, name: "Peaks above the clouds", use: "Roadmap" },
];

export function ListPicturesDemo(): JSX.Element {
    return (
        <List
            role="list"
            className="w-full max-w-lg list-none divide-y rounded-xl border ps-0"
        >
            {PICTURES.map(({ file, name, use }) => (
                <ListItem key={file} className="flex items-center gap-2 p-3">
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/${file}.webp`}
                        alt=""
                        className="h-14 w-20 shrink-0 rounded-md"
                    />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{name}</p>
                        <p className="text-sm text-muted-foreground">{use}</p>
                    </div>
                    <Button asChild variant="ghost" size="icon-sm">
                        <a
                            href={`${URLS.IMAGE_URLS.NATURE}/${file}.webp`}
                            download={`${name}.webp`}
                            aria-label={`Download ${name}`}
                        >
                            <DownloadIcon aria-hidden="true" />
                        </a>
                    </Button>
                </ListItem>
            ))}
        </List>
    );
}
