import { Component, inject, signal } from '@angular/core';
import { IntersectionObserverDirective } from '../../directives/intersection-observer.directive';
import { AnalyticsService } from '../../services/analytics.service';

interface Competency {
  title: string;
  text: string;
  icon: string;
}

@Component({
  standalone: true,
  selector: 'app-profile-section',
  imports: [IntersectionObserverDirective],
  templateUrl: './profile-section.component.html',
  styleUrls: ['./profile-section.component.scss'],
})
export class ProfileSectionComponent {
  private readonly analytics = inject(AnalyticsService);
  readonly isVisible = signal<boolean>(false);

  readonly credentials = [
    'Ingeniero Industrial',
    'Esp. Gerencia Financiera',
    'Mg. Alta Dirección',
    'Doctorando en Administración',
  ];

  readonly competencies: Competency[] = [
    {
      title: 'Dirección estratégica',
      text: 'Planeación estratégica, gestión del desempeño, KPI y decisiones basadas en datos.',
      icon: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M16.2 7.8l-2 6.3-6.4 2.1 2-6.3z',
    },
    {
      title: 'Gestión financiera',
      text: 'Presupuesto, control de costos, evaluación de inversiones y análisis de rentabilidad.',
      icon: 'M3 3v18h18 M7 14l4-4 4 3 5-6',
    },
    {
      title: 'Excelencia operacional',
      text: 'Gestión por procesos (BPM), Lean Six Sigma, productividad y mejora continua.',
      icon: 'M21 12a9 9 0 1 1-3-6.7 M21 3v6h-6',
    },
    {
      title: 'Innovación y transformación',
      text: 'Transformación digital, inteligencia artificial y automatización inteligente.',
      icon: 'M9 18h6 M10 22h4 M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z',
    },
    {
      title: 'Negocios y portafolios',
      text: 'Dirección de proyectos, PMO, productos digitales y oportunidades de negocio.',
      icon: 'M3 7h18v13H3z M8 7V4h8v3 M3 13h18',
    },
    {
      title: 'Gobierno y articulación',
      text: 'Gobernanza, gestión del cambio, stakeholders y alineación estratégica.',
      icon: 'M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M21 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
    },
  ];

  onVisibilityChange(visible: boolean): void {
    if (visible && !this.isVisible()) {
      this.isVisible.set(true);
      this.analytics.trackSectionView('profile');
    }
  }
}
