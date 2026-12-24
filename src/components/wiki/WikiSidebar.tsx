import { useEffect, useState } from "preact/hooks";
import { createPortal } from "preact/compat";
import FontAwesomePreact from "@/components/ui/FontAwesomePreact";
import { faBars } from "@fortawesome/free-solid-svg-icons/faBars";
import { faXmark } from "@fortawesome/free-solid-svg-icons/faXmark";
import "./WikiSidebar.sass";
import Button from "@/components/ui/Button.tsx";

export interface WikiSidebarItem {
  title: string;
  href: string;
}

interface Props {
  items: WikiSidebarItem[];
  heading?: string;
}

// mobile and tablets
const MOBILE_QUERY = "(max-width: 1023px)";

export default function WikiSidebar({
  items,
  heading = "فهرست آموزش‌ها",
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsSmallScreen(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!isOpen || !isSmallScreen) return;

    // closes the sidebar
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, isSmallScreen]);

  // base
  const sidebar = (
    <aside
      id="wiki-sidebar"
      class="wiki-sidebar"
      aria-labelledby="wiki-sidebar-heading"
    >
      <div class="wiki-sidebar__top">
        <h2 id="wiki-sidebar-heading" class="wiki-sidebar__heading">
          {heading}
        </h2>
        {isSmallScreen && (
          <Button
            type="button"
            variant={"secondary"}
            size={"rounded"}
            class="wiki-sidebar__close"
            onClick={() => setIsOpen(false)}
            aria-label="بستن فهرست آموزش‌ها"
          >
            <FontAwesomePreact icon={faXmark} />
          </Button>
        )}
      </div>
      <nav class="wiki-sidebar__nav" aria-label={heading}>
        <ul class="wiki-sidebar__list">
          {items.map((item) => (
            <li class="wiki-sidebar__item">
              <a
                class="wiki-sidebar__link"
                href={item.href}
                onClick={() => setIsOpen(false)}
              >
                <span class="wiki-sidebar__title">{item.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );

  return (
    <>
      <Button
        className="wiki-sidebar-toggle-button"
        variant={"secondary"}
        size={"rounded"}
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "بستن فهرست آموزش‌ها" : "نمایش فهرست آموزش‌ها"}
        aria-controls="wiki-sidebar"
        aria-expanded={isOpen}
      >
        <FontAwesomePreact icon={faBars} />
      </Button>

      {isSmallScreen ? (
        createPortal(
          <>
            <div
              class={`wiki-sidebar-backdrop${isOpen ? " is-open" : ""}`}
              onClick={() => setIsOpen(false)}
            />
            <div
              class={`wiki-sidebar-collapse is-portal${isOpen ? " is-open" : ""}`}
            >
              {sidebar}
            </div>
          </>,
          document.body,
        )
      ) : (
        <div class="wiki-sidebar-collapse">{sidebar}</div>
      )}
    </>
  );
}
