import { clamp } from "@/lib/math.ts";
import { useCallback, useEffect, useRef, useState } from "preact/hooks";

type GameClass = {
  id: string;
  name: string;
  latin: string;
  tagline: string;
  description: string;
  color: string;
  number: string;
};

const classes: GameClass[] = [
  {
    id: "mage",
    name: "جادوگر",
    latin: "MAGE",
    tagline: "استاد انرژی جادویی",
    description:
      "از فاصله‌ی امن آتش می‌باراند و با طلسم‌های باستانی میدان نبرد را کنترل می‌کند؛ شکننده اما ویرانگر.",
    color: "#8b7bff",
    number: "۰۱",
  },
  {
    id: "warrior",
    name: "جنگجو",
    latin: "WARRIOR",
    tagline: "سپر و شمشیر خط مقدم",
    description:
      "با زره سنگین و ضربه‌های کوبنده در دل نبرد می‌ایستد و تیم را در برابر حمله‌ها محافظت می‌کند.",
    color: "#ff6b4a",
    number: "۰۲",
  },
  {
    id: "assassin",
    name: "اساسین",
    latin: "ASSASSIN",
    tagline: "مرگ خاموش از سایه‌ها",
    description:
      "سریع و بی‌صدا از پشت دشمن ظاهر می‌شود، ضربه‌ی نهایی را می‌زند و پیش از واکنش ناپدید می‌شود.",
    color: "#e8cb0d",
    number: "۰۳",
  },
];

export default function ClassesSlider() {
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const lastIndex = classes.length - 1;

  const goTo = useCallback(
    (next: number) => {
      const target = clamp(next, 0, lastIndex);
      if (target === indexRef.current) return false;
      indexRef.current = target;
      setIndex(target);
      return true;
    },
    [lastIndex],
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const section = stage.closest<HTMLElement>(".classes") ?? stage;

    // Take over scrolling once the section covers (almost) the whole screen.
    // This lets the first class appear without any extra scrolling.
    const isActive = () => {
      const rect = section.getBoundingClientRect();
      const viewport = window.innerHeight;
      return rect.top <= viewport * 0.06 && rect.bottom >= viewport * 0.85;
    };

    const atEdge = (direction: number) =>
      (direction > 0 && indexRef.current === lastIndex) ||
      (direction < 0 && indexRef.current === 0);

    let lockedUntil = 0;
    let lastStepDirection = 0;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !isActive()) return;

      const direction = Math.sign(event.deltaY);
      if (direction === 0 || atEdge(direction)) return;

      // Keep the page frozen while the slider is active and move exactly one
      // class per wheel notch, regardless of the device's delta size or unit.
      event.preventDefault();

      const now = performance.now();
      // A quick change of direction should always respond immediately.
      if (now < lockedUntil && direction === lastStepDirection) return;

      if (goTo(indexRef.current + direction)) {
        lastStepDirection = direction;
        lockedUntil = now + 160;
      }
    };

    let touchStartY = 0;
    let touchEngaged = false;

    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? 0;
      touchEngaged = isActive();
    };

    const onTouchMove = (event: TouchEvent) => {
      if (!touchEngaged) return;
      const currentY = event.touches[0]?.clientY ?? touchStartY;
      const direction = Math.sign(touchStartY - currentY);
      if (direction === 0) return;
      if (atEdge(direction)) {
        touchEngaged = false;
        return;
      }
      event.preventDefault();
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (!touchEngaged) return;
      touchEngaged = false;
      const currentY = event.changedTouches[0]?.clientY ?? touchStartY;
      const delta = touchStartY - currentY;
      if (Math.abs(delta) < 45) return;
      goTo(indexRef.current + Math.sign(delta));
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: false });
    stage.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchmove", onTouchMove);
      stage.removeEventListener("touchend", onTouchEnd);
    };
  }, [goTo, lastIndex]);

  return (
    <div
      class="classes__stage"
      ref={stageRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="کلاس‌های بازی"
    >
      <div class="classes__viewport">
        <ul class="classes__track" role="list">
          {classes.map((item, itemIndex) => {
            const isActive = itemIndex === index;

            return (
              <li
                key={item.id}
                class={`class-slide${isActive ? " is-active" : ""}`}
                style={{
                  "--class-color": item.color,
                  transform: `translateY(${(itemIndex - index) * 100}%)`,
                }}
                aria-hidden={!isActive}
              >
                <article
                  class="class-card"
                  aria-labelledby={`class-${item.id}`}
                >
                  <div class="class-card__art" aria-hidden="true">
                    <span class="class-card__number">{item.number}</span>
                  </div>

                  <div class="class-card__body">
                    <span class="class-card__latin">{item.latin}</span>
                    <h2 id={`class-${item.id}`} class="class-card__name">
                      {item.name}
                    </h2>
                    <p class="class-card__tagline">{item.tagline}</p>
                    <p class="class-card__description">{item.description}</p>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>

      <div class="classes__nav">
        <button
          type="button"
          class="classes__arrow"
          aria-label="کلاس قبلی"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
        >
          ↑
        </button>

        <div class="classes__dots">
          {classes.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              class={`classes__dot${itemIndex === index ? " is-active" : ""}`}
              style={{ "--class-color": item.color }}
              aria-label={`رفتن به کلاس ${item.name}`}
              aria-current={itemIndex === index ? "true" : undefined}
              onClick={() => goTo(itemIndex)}
            />
          ))}
        </div>

        <button
          type="button"
          class="classes__arrow"
          aria-label="کلاس بعدی"
          disabled={index === lastIndex}
          onClick={() => goTo(index + 1)}
        >
          ↓
        </button>
      </div>

      <div class="classes__progress" aria-hidden="true">
        <span
          class="classes__progress-bar"
          style={{ width: `${((index + 1) / classes.length) * 100}%` }}
        />
      </div>

      <p class="visually-hidden" aria-live="polite">
        کلاس {classes[index].name}، {index + 1} از {classes.length}
      </p>
    </div>
  );
}
