import { useEffect } from "preact/hooks";
import useBottomBar from "@/hooks/useBottomBar.ts";
import "./BottomBar.sass";

export default function BottomBar() {
  const { isOpen, content, close } = useBottomBar();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPathChange = () => {
      close();
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("popstate", onPathChange);      // back/forward

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("popstate", onPathChange);
    };
  }, [isOpen, close]);

  return (
    <div
      class={`bottom-bar${isOpen ? " is-open" : ""}`}
      aria-hidden={!isOpen}
    >
      <div class="bottom-bar__backdrop" onClick={close} />
      <aside
        id="bottom-bar"
        class="bottom-bar__panel"
        aria-modal="true"
      >
        <div class="bottom-bar__content">{content}</div>
      </aside>
    </div>
  );
}
