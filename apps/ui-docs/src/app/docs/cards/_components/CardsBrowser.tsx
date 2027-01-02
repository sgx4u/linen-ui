"use client";

import { Fragment, type JSX, useState } from "react";

import type { TopicType } from "@/app/(landing-page)/_cards";
import list from "@/generated/cards/list.json";
import { getCardTitle, getTopicTitle } from "../_data/card-titles.data";

import { useLessMotion } from "@/app/(landing-page)/_utils/useLessMotion.hook";

import { SiteText } from "@/app/_components/site/SiteText";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
    getPagePatterns,
    getSectionPlace,
} from "../../_data/page-patterns.data";
import { SectionPattern } from "../../_components/PagePattern";
import { CardTopic } from "./CardTopic";

/** The first topic with a pattern, from 1. */
const { firstSection } = getPagePatterns("/docs/cards");

/** Renders every card by its topic, with a field that filters them. */
export function CardsBrowser(): JSX.Element {
    const [search, setSearch] = useState("");
    const [isMoving, setIsMoving] = useState(true);
    const isCalm = useLessMotion();

    const words = search.toLowerCase().trim();
    const topics = list.map(({ topic, names }) => ({
        topic: topic as TopicType,
        // The name of a topic finds all of its cards.
        names: getTopicTitle(topic).toLowerCase().includes(words)
            ? names
            : names.filter((name) =>
                  getCardTitle(name).toLowerCase().includes(words),
              ),
    }));
    const isEmpty = topics.every(({ names }) => names.length === 0);

    return (
        <>
            <div className="mbs-12 flex flex-col items-center gap-3 laptop:mbs-16 @mobile:flex-row @mobile:justify-between @mobile:gap-6">
                <SiteText as="title">Browse cards</SiteText>
                <Input
                    name="cards-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search cards..."
                    aria-label="Search cards"
                    className="w-auto"
                />
            </div>
            {!isCalm && (
                <div className="mbs-3 flex justify-center @mobile:justify-start">
                    <Switch
                        name="cards-moving"
                        size="sm"
                        label="Show movement"
                        checked={isMoving}
                        onCheckedChange={setIsMoving}
                    />
                </div>
            )}
            <p role="status" className="text-muted-foreground">
                {isEmpty && `No card matches "${search}".`}
            </p>
            {topics.map(({ topic, names }, index) => {
                const place = getSectionPlace(index, firstSection);

                return (
                    <Fragment key={topic}>
                        {place !== undefined && names.length > 0 && (
                            <SectionPattern place={place} />
                        )}
                        <CardTopic
                            topic={topic}
                            names={names}
                            isStill={isCalm || !isMoving}
                        />
                    </Fragment>
                );
            })}
        </>
    );
}
