import { Component, inject, signal } from '@angular/core';
import { IntersectionObserverDirective } from '../../directives/intersection-observer.directive';
import { CountUpDirective } from '../../directives/count-up.directive';
import { AnalyticsService } from '../../services/analytics.service';

interface Metric {
  value: number;
  title: string;
  description: string;
  company: string;
}

interface Benefit {
  amount: string;
  label: string;
  company: string;
}

@Component({
  standalone: true,
  selector: 'app-achievements-section',
  imports: [IntersectionObserverDirective, CountUpDirective],
  templateUrl: './achievements-section.component.html',
  styleUrls: ['./achievements-section.component.scss'],
})
export class AchievementsSectionComponent {
  private readonly analytics = inject(AnalyticsService);
  readonly isVisible = signal<boolean>(false);

  readonly metrics: Metric[] = [
    {
      value: 95,
      title: 'Eficiencia operativa',
      description: 'Modernización del sistema de gestión documental.',
      company: 'Seguros Bolívar',
    },
    {
      value: 90,
      title: 'Eficiencia operacional',
      description: 'Modelo de operaciones inteligentes SmartOps.',
      company: 'Beneficiar',
    },
    {
      value: 85,
      title: 'Eficiencia transversal',
      description: 'Automatización estratégica de procesos críticos.',
      company: 'Outsourcing S.A.',
    },
    {
      value: 80,
      title: 'Reducción de tiempos',
      description: 'Facturación electrónica y autogestión comercial.',
      company: 'Seguros Bolívar',
    },
    {
      value: 98,
      title: 'Satisfacción de usuarios',
      description: 'Soluciones financieras digitales (fintech).',
      company: 'Indra - Tecnocom',
    },
  ];

  readonly benefits: Benefit[] = [
    { amount: 'COP 610 M', label: 'anuales', company: 'Seguros Bolívar' },
    { amount: 'COP 360 M', label: 'por proyecto', company: 'Indra - Tecnocom' },
    { amount: 'COP 218 M', label: 'anuales', company: 'Beneficiar' },
    { amount: 'COP 180 M', label: 'anuales', company: 'Outsourcing S.A.' },
    { amount: 'COP 100 M', label: 'margen incremental', company: 'Dixmasoft · Seguros Alfa' },
  ];

  onVisibilityChange(visible: boolean): void {
    if (visible && !this.isVisible()) {
      this.isVisible.set(true);
      this.analytics.trackSectionView('achievements');
    }
  }
}
