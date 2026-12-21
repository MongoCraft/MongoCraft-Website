import { atom } from "nanostores";
import type { ComponentChildren } from "preact";

export const $popupVisible = atom(false);
export const $popupContent = atom<ComponentChildren>(null);
