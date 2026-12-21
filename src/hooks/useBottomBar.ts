import type { ComponentChildren } from "preact";
import { useCallback } from "preact/hooks";
import { useStore } from "@nanostores/preact";
import {
  $bottomBarContent,
  $bottomBarVisible,
} from "@/stores/bottomBar";

export default function useBottomBar() {
  const isOpen = useStore($bottomBarVisible);
  const content = useStore($bottomBarContent);

  const setContent = useCallback((nextContent: ComponentChildren) => {
    $bottomBarContent.set(nextContent);
  }, []);

  const open = useCallback((nextContent?: ComponentChildren) => {
    if (nextContent !== undefined) {
      $bottomBarContent.set(nextContent);
    }
    $bottomBarVisible.set(true);
  }, []);

  const close = useCallback(() => {
    $bottomBarVisible.set(false);
  }, []);

  const toggle = useCallback((nextContent?: ComponentChildren) => {
    if (nextContent !== undefined) {
      $bottomBarContent.set(nextContent);
    }
    $bottomBarVisible.set(!$bottomBarVisible.get());
  }, []);

  return { isOpen, content, open, close, toggle, setContent };
}
