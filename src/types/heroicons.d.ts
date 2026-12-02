/**
 * Heroicons ships React component types, but this project renders them
 * through Preact compat. Re-declare the icons we use with Preact types so
 * JSX and the SVG props stay type-safe without pulling in `@types/react`.
 */
declare module "@heroicons/react/24/solid" {
  import type { ComponentType, SVGAttributes } from "preact";

  interface HeroIconProps extends SVGAttributes<SVGSVGElement> {
    title?: string;
    titleId?: string;
  }

  export const ArrowsPointingOutIcon: ComponentType<HeroIconProps>;
  export const PauseIcon: ComponentType<HeroIconProps>;
  export const PlayIcon: ComponentType<HeroIconProps>;
  export const ShoppingBagIcon: ComponentType<HeroIconProps>;
  export const SpeakerWaveIcon: ComponentType<HeroIconProps>;
  export const SpeakerXMarkIcon: ComponentType<HeroIconProps>;
}
