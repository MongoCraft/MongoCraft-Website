import { useEffect, useRef, useState } from "preact/hooks";

export interface TableOfContentsItem {
  id: string;
  title: string;
}

interface Props {
  items: TableOfContentsItem[];
}

export default function TableOfContentsClient({ items }: Props) {
  const [activeId, setActiveId] = useState("");
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => section !== null);

    if (!sections.length) return;

    const updateActive = () => {
      const header = document.querySelector<HTMLElement>(".header");
      const headerHeight = header?.getBoundingClientRect().height ?? 0;
      const offset = headerHeight + 32;

      let current = sections[0].id;

      for (const section of sections) {
        if (section.getBoundingClientRect().top <= offset) {
          current = section.id;
        } else {
          break;
        }
      }

      const atPageBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;

      if (atPageBottom) {
        current = sections[sections.length - 1].id;
      }

      setActiveId((previous) => (previous === current ? previous : current));
    };

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        updateActive();
        frame = 0;
      });
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  useEffect(() => {
    if (!activeId) return;

    const list = listRef.current;
    if (!list) return;

    // Only the horizontal mobile list needs adjusting; never scroll the page.
    if (list.scrollWidth <= list.clientWidth + 1) return;

    const activeLink = list.querySelector<HTMLElement>(
      `[data-toc-link="${activeId}"]`,
    );
    if (!activeLink) return;

    const listRect = list.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const listCenter = listRect.left + listRect.width / 2;
    const linkCenter = linkRect.left + linkRect.width / 2;
    const delta = linkCenter - listCenter;

    if (Math.abs(delta) < 1) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    list.scrollBy({
      left: delta,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [activeId]);

  return (
    <ol class="toc__list" ref={listRef}>
      {items.map((item, index) => {
        const isActive = activeId === item.id;

        return (
          <li key={item.id} class="toc__item">
            <a
              class={`toc__link${isActive ? " is-active" : ""}`}
              href={`#${item.id}`}
              data-toc-link={item.id}
              aria-current={isActive ? "location" : undefined}
              onClick={() => setActiveId(item.id)}
            >
              <span class="toc__title">{item.title}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}
