import { useEffect, useRef } from "preact/hooks";
import usePopup from "@/hooks/usePopup";
import FontAwesomePreact from "@/components/ui/FontAwesomePreact";
import { faXmark } from "@fortawesome/free-solid-svg-icons/faXmark";
import "./Popup.sass";
import Button from "@/components/ui/Button.tsx";

export default function Popup() {
  const { isOpen, content, close } = usePopup();
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPopState = () => close();

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", onPopState);

    panelRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onPopState);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, close]);

  const onBackdropClick = (event: MouseEvent) => {
    if (event.target === event.currentTarget) close();
  };

  return (
    <div class={`popup${isOpen ? " is-open" : ""}`} aria-hidden={!isOpen}>
      <div class="popup__backdrop" onClick={onBackdropClick} />
      <div
        ref={panelRef}
        id="popup"
        class="popup__panel"
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
      >
        <Button
          className="button--rounded popup__close"
          variant={"outline"}
          size={"sm"}
          onClick={close}
          aria-label="بستن"
        >
          <FontAwesomePreact icon={faXmark} />
        </Button>
        <div class="popup__content">{content}</div>
      </div>
    </div>
  );
}
