import source from '../../../CHANGELOG.md?raw';

export type Kind = 'new' | 'improved' | 'fixed' | 'removed';

export interface Change {
    /** The early versions do not say what kind of change it was. */
    kind?: Kind;
    text: string;
}

export interface Release {
    version: string;
    /** As YYYY-MM-DD. The early versions cover a period. */
    from: string;
    to: string;
    changes: Change[];
}

const KINDS: Record<string, Kind> = { Added: 'new', Changed: 'improved', Fixed: 'fixed', Security: 'fixed', Removed: 'removed' };

/** Reads the list that is kept in CHANGELOG.md, newest first. */
function read(markdown: string): Release[] {
    const releases: Release[] = [];
    let kind: Kind | undefined;
    for (const line of markdown.split(/\r?\n/)) {
        const title = line.match(/^## \[(.+?)\] - (\d{4}-\d\d-\d\d)(?: to (\d{4}-\d\d-\d\d))?/);
        const release = releases[releases.length - 1];
        if (title) {
            releases.push({ version: title[1], from: title[2], to: title[3] ?? title[2], changes: [] });
            kind = undefined;
        } else if (!release) continue;
        else if (line.startsWith('### ')) kind = KINDS[line.slice(4).trim()];
        // The commits behind a change say nothing to the reader.
        else if (line.startsWith('- ')) release.changes.push({ kind, text: line.slice(2).replace(/\s*\((?:`[0-9a-f]{7,8}`(?:, )?)+\)/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') });
        else if (/^\s+\S/.test(line) && release.changes.length) release.changes[release.changes.length - 1].text += ` ${line.trim()}`;
    }
    return releases;
}

export const releases = read(source);
