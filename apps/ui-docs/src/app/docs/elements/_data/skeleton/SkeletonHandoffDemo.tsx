"use client";

import { type JSX, useState } from "react";
import Link from "next/link";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function SkeletonHandoffDemo(): JSX.Element {
    const [loading, setLoading] = useState(true);

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-6">
            <article
                aria-busy={loading}
                className="w-full space-y-3 rounded-xl border p-6"
            >
                <Skeleton
                    loading={loading}
                    shape="block"
                    animation="wave"
                    className="h-44"
                >
                    <img
                        src={`${URLS.IMAGE_URLS.NATURE}/103.webp`}
                        alt="The keys of a piano"
                        className="h-44 w-full rounded-md object-cover"
                    />
                </Skeleton>
                <div className="flex items-center gap-2">
                    <Skeleton loading={loading} shape="circle" animation="wave">
                        <div className="flex">
                            <AvatarModule
                                name="Theme Designer"
                                src={IMAGES.USER[0]}
                                aria-hidden="true"
                            />
                        </div>
                    </Skeleton>
                    <div className="min-w-0 flex-1 space-y-1">
                        <Skeleton
                            loading={loading}
                            animation="wave"
                            className="h-5 w-32"
                        >
                            <p className="text-sm font-medium">
                                Theme Designer
                            </p>
                        </Skeleton>
                        <Skeleton
                            loading={loading}
                            animation="wave"
                            className="w-20"
                        >
                            <p className="text-xs text-muted-foreground">
                                Styling
                            </p>
                        </Skeleton>
                    </div>
                </div>
                <Skeleton
                    loading={loading}
                    animation="wave"
                    className="h-6 w-4/5"
                >
                    <h3 className="text-lg leading-6 font-semibold">
                        A theme in one file
                    </h3>
                </Skeleton>
                <Skeleton
                    loading={loading}
                    animation="wave"
                    className="h-15 mobile:h-10"
                >
                    <p className="min-h-15 text-sm text-muted-foreground mobile:min-h-10">
                        Change the colors and corners once, and every component
                        follows.
                    </p>
                </Skeleton>
                <Skeleton
                    loading={loading}
                    shape="rectangle"
                    animation="wave"
                    className="h-8 w-28"
                >
                    <Button asChild size="sm">
                        <Link href="/docs/styling">Read the guide</Link>
                    </Button>
                </Skeleton>
            </article>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setLoading(!loading)}
            >
                {loading ? "Show the content" : "Load again"}
            </Button>
        </div>
    );
}
