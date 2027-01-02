import type { ComponentType } from "react";

import type { WallCardType } from "../_utils/card-deck.util";

/**
 * The cards of the first page. Each file holds the cards of one topic, by their
 * names. The page `/cards` of the development server shows all of them.
 */
const LOADERS = {
    access: () => import("./access"),
    accounts: () => import("./accounts"),
    actions: () => import("./actions"),
    agent: () => import("./agent"),
    alerts: () => import("./alerts"),
    camera: () => import("./camera"),
    charts: () => import("./charts"),
    chat: () => import("./chat"),
    choices: () => import("./choices"),
    code: () => import("./code"),
    colors: () => import("./colors"),
    dashboards: () => import("./dashboards"),
    dates: () => import("./dates"),
    docs: () => import("./docs"),
    drawing: () => import("./drawing"),
    files: () => import("./files"),
    forms: () => import("./forms"),
    git: () => import("./git"),
    inputs: () => import("./inputs"),
    kits: () => import("./kits"),
    layouts: () => import("./layouts"),
    mail: () => import("./mail"),
    money: () => import("./money"),
    motion: () => import("./motion"),
    navigation: () => import("./navigation"),
    notes: () => import("./notes"),
    numbers: () => import("./numbers"),
    overlays: () => import("./overlays"),
    people: () => import("./people"),
    pictures: () => import("./pictures"),
    servers: () => import("./servers"),
    shopping: () => import("./shopping"),
    states: () => import("./states"),
    tables: () => import("./tables"),
    tasks: () => import("./tasks"),
    themes: () => import("./themes"),
    travel: () => import("./travel"),
    type: () => import("./type"),
    video: () => import("./video"),
} satisfies Record<
    string,
    () => Promise<{ cards: Record<string, ComponentType> }>
>;

export type TopicType = keyof typeof LOADERS;

export const TOPICS = Object.keys(LOADERS) as Array<TopicType>;

/** Loads the cards of one topic. */
export async function loadCards(
    topic: TopicType,
): Promise<Array<WallCardType>> {
    const { cards } = await LOADERS[topic]();

    return Object.entries<ComponentType>(cards).map(([name, Card]) => ({
        topic,
        name,
        Card,
    }));
}
