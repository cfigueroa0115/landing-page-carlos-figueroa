import { Component, computed, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ScrollService } from '../../services/scroll.service';
import { AnalyticsService } from '../../services/analytics.service';
import { I18nService } from '../../services/i18n.service';
import { HeroBgComponent } from '../hero-bg/hero-bg.component';
import { CountUpDirective } from '../../directives/count-up.directive';

@Component({
  standalone: true,
  selector: 'app-hero-section',
  imports: [HeroBgComponent, CountUpDirective],
  templateUrl: './hero-section.component.html',
  styleUrls: ['./hero-section.component.scss'],
})
export class HeroSectionComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly scrollService = inject(ScrollService);
  private readonly analytics = inject(AnalyticsService);

  private readonly i18n = inject(I18nService);
  readonly c = computed(() => this.i18n.c().hero);

  downloadError = signal<string>('');

  downloadCV(): void {
    this.downloadError.set('');
    this.analytics.trackDownloadCV();

    if (!isPlatformBrowser(this.platformId)) return;

    const link = document.createElement('a');
    link.href = this.i18n.cvPath();
    link.download = 'CV-Carlos-Figueroa.pdf';
    link.target = '_blank';

    fetch(link.href, { method: 'HEAD' })
      .then((response) => {
        if (response.ok) {
          link.click();
        } else {
          this.downloadError.set(this.c().errUnavailable);
        }
      })
      .catch(() => {
        this.downloadError.set(this.c().errNetwork);
      });
  }

  scrollToTimeline(): void {
    this.scrollService.scrollToSection('timeline');
  }

  scrollToContact(): void {
    this.scrollService.scrollToSection('contact');
  }
}
