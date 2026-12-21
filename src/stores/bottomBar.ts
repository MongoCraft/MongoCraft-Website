import type { ComponentChildren } from "preact";
import { atom } from "nanostores";

export const $bottomBarVisible = atom(false);
export const $bottomBarContent = atom<ComponentChildren>(null);
