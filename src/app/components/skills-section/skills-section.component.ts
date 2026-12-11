import { Component, computed, inject, signal } from '@angular/core';
import { IntersectionObserverDirective } from '../../directives/intersection-observer.directive';
import { AnalyticsService } from '../../services/analytics.service';
import { I18nService } from '../../services/i18n.service';

/** Language proficiency bar values, in the same order as the content. */
const LANGUAGE_VALUES = [100, 75];

@Component({
  standalone: true,
  selector: 'app-skills-section',
  imports: [IntersectionObserverDirective],
  templateUrl: './skills-section.component.html',
  styleUrls: ['./skills-section.component.scss'],
})
export class SkillsSectionComponent {
  private readonly analytics = inject(AnalyticsService);
  private readonly i18n = inject(I18nService);
  readonly isVisible = signal<boolean>(false);

  readonly c = computed(() => this.i18n.c().skills);
  readonly languages = computed(() => this.c().languages.map((l, i) => ({ ...l, value: LANGUAGE_VALUES[i] })));

  onVisibilityChange(visible: boolean): void {
    if (visible && !this.isVisible()) {
      this.isVisible.set(true);
      this.analytics.trackSectionView('skills');
    }
  }
}
