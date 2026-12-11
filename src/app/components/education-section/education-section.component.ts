import { Component, computed, inject, signal } from '@angular/core';
import { IntersectionObserverDirective } from '../../directives/intersection-observer.directive';
import { AnalyticsService } from '../../services/analytics.service';
import { I18nService } from '../../services/i18n.service';

@Component({
  standalone: true,
  selector: 'app-education-section',
  imports: [IntersectionObserverDirective],
  templateUrl: './education-section.component.html',
  styleUrls: ['./education-section.component.scss'],
})
export class EducationSectionComponent {
  private readonly analytics = inject(AnalyticsService);
  private readonly i18n = inject(I18nService);
  readonly isVisible = signal<boolean>(false);

  readonly c = computed(() => this.i18n.c().education);

  onVisibilityChange(visible: boolean): void {
    if (visible && !this.isVisible()) {
      this.isVisible.set(true);
      this.analytics.trackSectionView('education');
    }
  }
}
