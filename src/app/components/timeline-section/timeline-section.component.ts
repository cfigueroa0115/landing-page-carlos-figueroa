import { Component, inject, signal, computed, NgZone, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ThemeService } from '../../services/theme.service';
import { IntersectionObserverDirective } from '../../directives/intersection-observer.directive';
import { AnalyticsService } from '../../services/analytics.service';
import { I18nService } from '../../services/i18n.service';

/** Gauge value per consulting project, by id (language-independent). */
const CONSULTING_VALUES: Record<string, number> = {
  defensoria: 40,
  mintic: 35,
  invima: 88.5,
};

const AUTOPLAY_MS = 7000;

@Component({
  standalone: true,
  selector: 'app-timeline-section',
  imports: [IntersectionObserverDirective],
  templateUrl: './timeline-section.component.html',
  styleUrls: ['./timeline-section.component.scss'],
})
export class TimelineSectionComponent implements OnDestroy {
  private readonly analytics = inject(AnalyticsService);
  private readonly ngZone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly theme = inject(ThemeService);
  private readonly i18n = inject(I18nService);

  readonly c = computed(() => this.i18n.c().timeline);

  readonly isVisible = signal<boolean>(false);
  readonly consultingVisible = signal<boolean>(false);
  readonly selectedId = signal<string>('bolivar');
  readonly consultingId = signal<string>('defensoria');
  readonly shown = signal<number>(0);
  readonly cycle = signal<number>(0);

  private timer: ReturnType<typeof setInterval> | null = null;
  private rafId: number | null = null;
  private inView = false;

  readonly roles = computed(() => this.c().roles);
  readonly selected = computed(() => this.roles().find((r) => r.id === this.selectedId()) ?? this.roles()[0]);

  readonly consulting = computed(() =>
    this.c().consulting.map((x) => {
      const value = CONSULTING_VALUES[x.id] ?? 0;
      return { ...x, value, valueText: value.toLocaleString(this.i18n.locale()) };
    }),
  );
  readonly currentConsulting = computed(
    () => this.consulting().find((x) => x.id === this.consultingId()) ?? this.consulting()[0],
  );
  readonly shownText = computed(() =>
    this.shown().toLocaleString(this.i18n.locale(), { maximumFractionDigits: 1, minimumFractionDigits: 0 }),
  );
  readonly cycleKey = computed(() => [this.cycle()]);

  onVisibilityChange(visible: boolean): void {
    if (visible && !this.isVisible()) {
      this.isVisible.set(true);
      this.analytics.trackSectionView('timeline');
    }
  }

  select(id: string): void {
    if (id === this.selectedId()) return;
    this.selectedId.set(id);
    this.analytics.trackClick('timeline_' + id);
  }

  onTabKeydown(event: KeyboardEvent, index: number): void {
    const last = this.roles().length - 1;
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    if (next < 0) return;

    event.preventDefault();
    this.select(this.roles()[next].id);
    const tabs = (event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>('[role="tab"]');
    tabs?.[next]?.focus();
  }

  // ---- Consulting: dynamic selector with auto-rotation ----
  onConsultingVisible(visible: boolean): void {
    this.inView = visible;
    if (visible) {
      if (!this.consultingVisible()) {
        this.consultingVisible.set(true);
        this.analytics.trackSectionView('consulting');
        this.animateTo(this.currentConsulting().value);
      }
      this.startAutoplay();
    } else {
      this.stopAutoplay();
    }
  }

  selectConsulting(id: string, manual = true): void {
    if (id === this.consultingId()) return;
    this.consultingId.set(id);
    this.cycle.update((n) => n + 1);
    this.animateTo(this.currentConsulting().value);
    if (manual) {
      this.analytics.trackClick('consulting_' + id);
      this.startAutoplay();
    }
  }

  onConsultingKeydown(event: KeyboardEvent, index: number): void {
    const list = this.consulting();
    const last = list.length - 1;
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index === 0 ? last : index - 1;
    if (next < 0) return;
    event.preventDefault();
    this.selectConsulting(list[next].id);
    const tabs = (event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>('[role="tab"]');
    tabs?.[next]?.focus();
  }

  pauseAutoplay(): void {
    this.stopAutoplay();
  }

  resumeAutoplay(): void {
    if (this.inView) {
      this.cycle.update((n) => n + 1);
      this.startAutoplay();
    }
  }

  private get canAutoplay(): boolean {
    return isPlatformBrowser(this.platformId) && !this.theme.prefersReducedMotion();
  }

  private startAutoplay(): void {
    this.stopAutoplay();
    if (!this.canAutoplay) return;
    this.ngZone.runOutsideAngular(() => {
      this.timer = setInterval(() => {
        this.ngZone.run(() => {
          const list = this.consulting();
          const i = list.findIndex((x) => x.id === this.consultingId());
          this.selectConsulting(list[(i + 1) % list.length].id, false);
        });
      }, AUTOPLAY_MS);
    });
  }

  private stopAutoplay(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private animateTo(target: number): void {
    if (this.rafId !== null && isPlatformBrowser(this.platformId)) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (!isPlatformBrowser(this.platformId) || this.theme.prefersReducedMotion()) {
      this.shown.set(target);
      return;
    }
    const from = this.shown();
    const start = performance.now();
    const duration = 900;
    const step = (now: number): void => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      this.shown.set(Math.round((from + (target - from) * eased) * 10) / 10);
      if (p < 1) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.shown.set(target);
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(step);
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
  }
}
