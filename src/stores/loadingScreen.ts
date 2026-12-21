import {atom} from "nanostores";

const STORAGE_KEY = "mongocraft:loading-screen-seen";

export const $loadingSeen = atom(false);

function getStorage() {
    if (typeof window === "undefined") return null;

    try {
        return window.sessionStorage;
    } catch {
        return null;
    }
}

export function loadLoadingSeen() {
    const storage = getStorage();
    if (!storage) return false;

    try {
        return storage.getItem(STORAGE_KEY) === "true";
    } catch {
        return false;
    }
}

export function setLoadingSeenPersisted(nextValue: boolean) {
    $loadingSeen.set(nextValue);

    const storage = getStorage();
    if (!storage) return;

    try {
        if (nextValue) {
            storage.setItem(STORAGE_KEY, "true");
        } else {
            storage.removeItem(STORAGE_KEY);
        }
    } catch {
        // Storage can be unavailable in restricted browsing modes.
    }
}
