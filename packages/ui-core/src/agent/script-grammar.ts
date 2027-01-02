/**
 * The line-script grammar of `change_page` and of a text answer.
 * Importing this module does no work.
 */

/**
 * The script grammar a model reads. `pageAgentTools` uses it as the
 * `change_page` description, and `pageAgentPrompt` with `answer:
 * "text"` puts it in the system text.
 */
export const scriptGrammar: string = [
    "Change the page with a line script, one change per line. Put every change in this one script: it applies whole or not at all.",
    "Target: an id (a12), a type (Badge: every Badge), a match Type[prop=value], or a path Card[title=Plan] > Button (the Buttons inside that Card). :first or :last picks one (List > ListItem:last). An id is easy to misread. Name a Node that has words of its own by a match, as in: move Card[title=B] before Card[title=A].",
    'Values with spaces are "quoted"; lists are JSON. New Nodes get their ids in the answer; later lines reach them by type, match or path.',
    "set <target> prop=value ...",
    "del <target>",
    "move <target> after|before|into <target>",
    "wrap <target> [<target> ...] as <Type> prop=value ...   puts those sibling Nodes inside a new parent, in place",
    "add after|before|into <target>   then the new Nodes, indented one space per level:",
    '  Card title="A"',
    "   Badge label=New",
    "  repeat m status            one template, then one row for each copy. A row holds only the words that differ; the rest stays in the template:",
    '   Card title="$m tent" description="$m series tent for all seasons."',
    "    Badge label=$status",
    "   Alpine | Active",
    "   Basecamp | Paused",
    "copy <target> [after|before|into <target>] prop=value ...   then indented lines change Nodes inside the copy:",
    "  Badge label=Active variant=success",
    'Table commands take a Table, DataTable or Chart as a target, usually its id. It holds its rows as one flat list: rows=["Ada","London","Bo","Paris"]',
    'cell a55 "Sam Okafor" Status=Online Role="QA lead"     the row is named by its first cell',
    'row a55 add [first] "Noor Haddad" "Data engineer" Amman Online',
    'row a55 drop "Mia Rossi"',
    "col a55 drop Location",
].join("\n");
