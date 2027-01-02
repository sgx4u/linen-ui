/** The titles of the topics whose file has a shorter name. */
const TOPICS: Record<string, string> = {
    access: "Accessibility",
    agent: "AI agent",
    camera: "Camera and photos",
    chat: "Chat and messages",
    docs: "Docs and articles",
    kits: "Small kits",
    people: "People and teams",
    shopping: "Shopping and food",
    travel: "Travel and places",
    type: "Typography",
    video: "Video and music",
};

/** The words of a name that are not written in small letters. */
const WORDS: Record<string, string> = {
    api: "API",
    json: "JSON",
};

/** The title of a topic, by the name of its file. */
export function getTopicTitle(topic: string): string {
    return TOPICS[topic] ?? `${topic.charAt(0).toUpperCase()}${topic.slice(1)}`;
}

/** The title of a card: its name in words, so `groupPoll` is "Group poll". */
export function getCardTitle(name: string): string {
    const words = name
        .split(/(?=[A-Z])/)
        .map((word) => word.toLowerCase())
        .map((word) => WORDS[word] ?? word)
        .join(" ");

    return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
}
