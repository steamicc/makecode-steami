/** What is used of the package @steamicc/partage. Its names are in French, as in the Python editor. */

/** A project as a link holds it: what MakeCode reads in an address (#project:...), before its compression. */
export interface SharedProject {
    meta: { cloudId: string; targetVersions: pxt.TargetVersions; editor: string; name: string };
    /** The files, in JSON. */
    source: string;
}

/** A copy that this browser put online. */
export interface Copy {
    /** The number that the service knows. It does not give the link. */
    id: string;
    /** The secret part of the link. */
    slug: string;
    /** The id of the project, and its name. */
    projet: string;
    nom: string;
    creeLe: number;
    /** attente: its sending was never confirmed. */
    etat: 'attente' | 'en-ligne';
}

export interface Format {
    compresser(project: SharedProject): Promise<Uint8Array>;
    lire(bytes: Uint8Array): Promise<SharedProject>;
}

/** creer never rejects: a copy, or the code of what went wrong. */
export interface Sharing {
    creer(
        project: SharedProject & { id: string; etiquette: string },
        /** What a failed sending gave: sends the same copy again. */
        reprise?: unknown,
    ): Promise<{ copie?: Copy; code?: string; reprise?: unknown }>;
    /** Rejects when the copy may still be online. */
    supprimer(copy: Copy): Promise<void>;
    /** The copies of all the projects, the most recent first. */
    toutes(): Promise<Copy[]>;
}

export interface OpeningState {
    phase: 'lecture' | 'lue' | 'ouverture' | 'erreur';
    erreur?: string;
    /** Another try would give the same answer. */
    definitive?: boolean;
}

/** Follows the short link of the address, one at a time. */
export interface Opening {
    getEtat(): OpeningState | null;
    abonner(listener: () => void): () => void;
    suivre(): boolean;
    ouvrir(
        open: (
            project: SharedProject,
            result: { signal: AbortSignal; reussi(): boolean; echoue(): boolean },
        ) => void,
    ): void;
    annuler(): void;
    reessayer(): void;
    fermer(): void;
}

export interface Client {
    // The requests: used by the package only.
    lire(id: string): Promise<ArrayBuffer>;
}

// Built from sharing.mjs.
declare const SteamiSharing: {
    setting: { adresse: string } | null;
    compress(bytes: Uint8Array): Promise<Uint8Array>;
    decompress(bytes: Uint8Array, limit: number): Promise<Uint8Array>;
    FormatError: new (code: 'illisible' | 'trop-grand' | 'version') => Error;
    slugOf(hash: string): { slug?: string } | null;
    createClient(address: string): Client;
    createSharing(client: Client, format: Format): Sharing;
    followLinks(options: {
        client: Client;
        lire(bytes: Uint8Array): Promise<{ projet: SharedProject }>;
        /** Where the link is: the address of the page by default. */
        location?: { hash: string; pathname: string; search: string };
        history?: { state: unknown; replaceState(): void };
    }): Opening;
};

/** Read when it is used: the tests give their own. */
export const sharing = () => SteamiSharing;
