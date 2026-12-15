import {
  afterNextRender,
  Directive,
  ElementRef,
  inject,
  input,
  OnDestroy,
  signal,
} from "@angular/core";

/**
 * Reveal on scroll (Apple-like fade / slide-up).
 *
 * Usage: `appReveal` or `appReveal="120ms"` / `[appReveal]="'120ms'"`.
 * Respects prefers-reduced-motion.
 */
@Directive({
  selector: "[appReveal]",
  host: {
    class: "app-reveal",
    "[class.app-reveal--in]": "visible()",
    "[style.--reveal-delay]": "delay()",
  },
})
export class RevealDirective implements OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private observer: IntersectionObserver | null = null;

  readonly delay = input("0ms", { alias: "appReveal" });
  readonly visible = signal(false);

  constructor() {
    afterNextRender(() => {
      const el = this.host.nativeElement;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        this.visible.set(true);
        return;
      }

      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              this.visible.set(true);
              this.observer?.unobserve(entry.target);
            }
          }
        },
        { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
      );
      this.observer.observe(el);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.observer = null;
  }
}
