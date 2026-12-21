import { useEffect, useRef, useState } from "preact/hooks";

export interface TableOfContentsItem {
  id: string;
  title: string;
}

interface Props {
  items: TableOfContentsItem[];
}

const SEP = "\u0001";

export default function TableOfContentsClient({ items }: Props) {
  const [activeId, setActiveId] = useState("");
  const listRef = useRef<HTMLOListElement>(null);

  // Cache everything measured from layout. Read once in `measure()`,
  // compared with cheap arithmetic on scroll.
  const sectionsRef = useRef<HTMLElement[]>([]);
  const offsetsRef = useRef<number[]>([]);   // document-relative tops
  const offsetRef = useRef(0);               // header height + gap
  const maxScrollRef = useRef(Infinity);

  // Effect only re-runs when the *set* of ids changes, not on every
  // parent render that produces a new array reference.
  const idsKey = items.map((i) => i.id).join(SEP);

  useEffect(() => {
    const ids = idsKey ? idsKey.split(SEP) : [];
    const sections = ids
        .map((id) => document.getElementById(id))
        .filter((s): s is HTMLElement => s !== null);

    sectionsRef.current = sections;
    offsetsRef.current = [];

    if (sections.length === 0) return;

    const measure = () => {
      const header = document.querySelector<HTMLElement>(".header");
      offsetRef.current = (header?.getBoundingClientRect().height ?? 0) + 32;

      const scrollY = window.scrollY;
      offsetsRef.current = sections.map(
          (s) => s.getBoundingClientRect().top + scrollY,
      );
      maxScrollRef.current =
          document.documentElement.scrollHeight - window.innerHeight;
    };

    const updateActive = () => {
      const offsets = offsetsRef.current;
      if (offsets.length === 0) return;

      const y = window.scrollY + offsetRef.current;

      // Offsets are in document order, so a linear scan is O(N) with
      // no layout reads. (Binary search is possible but N is tiny.)
      let idx = 0;
      for (let i = 0; i < offsets.length; i++) {
        if (offsets[i] <= y) idx = i;
        else break;
      }

      if (window.scrollY >= maxScrollRef.current - 4) {
        idx = offsets.length - 1;
      }

      const next = sections[idx].id;
      setActiveId((prev) => (prev === next ? prev : next));
    };

    measure();
    updateActive();

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        updateActive();
      });
    };

    const onResize = () => {
      measure();
      updateActive();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    // Re-measure if content height changes (lazy images, web fonts, etc.).
    const ro = new ResizeObserver(onResize);
    ro.observe(document.documentElement);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
    };
  }, [idsKey]);

  useEffect(() => {
    if (!activeId) return;

    const list = listRef.current;
    if (!list) return;

    // Only the horizontal mobile list needs adjusting; never scroll the page.
    if (list.scrollWidth <= list.clientWidth + 1) return;

    const activeLink = list.querySelector<HTMLElement>(
        `[data-toc-link="${CSS.escape(activeId)}"]`,
    );
    if (!activeLink) return;

    const listRect = list.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const delta =
        linkRect.left + linkRect.width / 2 -
        (listRect.left + listRect.width / 2);

    if (Math.abs(delta) < 1) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;

    list.scrollBy({
      left: delta,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [activeId]);

  return (
      <ol class="toc__list" ref={listRef}>
        {items.map((item) => {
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