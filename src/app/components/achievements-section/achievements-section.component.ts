import { Component, computed, inject, signal } from '@angular/core';
import { IntersectionObserverDirective } from '../../directives/intersection-observer.directive';
import { CountUpDirective } from '../../directives/count-up.directive';
import { AnalyticsService } from '../../services/analytics.service';
import { I18nService } from '../../services/i18n.service';

/** Metric percentages, in the same order as the content (language-independent). */
const VALUES = [95, 90, 85, 80, 98];

@Component({
  standalone: true,
  selector: 'app-achievements-section',
  imports: [IntersectionObserverDirective, CountUpDirective],
  templateUrl: './achievements-section.component.html',
  styleUrls: ['./achievements-section.component.scss'],
})
export class AchievementsSectionComponent {
  private readonly analytics = inject(AnalyticsService);
  private readonly i18n = inject(I18nService);
  readonly isVisible = signal<boolean>(false);

  readonly c = computed(() => this.i18n.c().achievements);
  readonly metrics = computed(() => this.c().metrics.map((m, i) => ({ ...m, value: VALUES[i] })));

  onVisibilityChange(visible: boolean): void {
    if (visible && !this.isVisible()) {
      this.isVisible.set(true);
      this.analytics.trackSectionView('achievements');
    }
  }
}