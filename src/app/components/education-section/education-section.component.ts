import { Component, inject, signal } from '@angular/core';
import { IntersectionObserverDirective } from '../../directives/intersection-observer.directive';
import { AnalyticsService } from '../../services/analytics.service';

interface Degree {
  level: string;
  title: string;
  institution: string;
  period: string;
  note?: string;
}

interface Cert {
  year: string;
  text: string;
  issuer: string;
}

interface Teaching {
  institution: string;
  role: string;
  period: string;
}

@Component({
  standalone: true,
  selector: 'app-education-section',
  imports: [IntersectionObserverDirective],
  templateUrl: './education-section.component.html',
  styleUrls: ['./education-section.component.scss'],
})
export class EducationSectionComponent {
  private readonly analytics = inject(AnalyticsService);
  readonly isVisible = signal<boolean>(false);

  readonly degrees: Degree[] = [
    {
      level: 'Doctorado',
      title: 'Doctorando en Administración de Empresas',
      institution: 'Universidad de Investigación e Innovación de México',
      period: '2024 – En curso',
    },
    {
      level: 'Maestría',
      title: 'Magíster en Alta Dirección',
      institution: 'Universidad Rey Juan Carlos, España',
      period: '2024',
      note: 'Título convalidado por el Ministerio de Educación Nacional · Resolución 021813',
    },
    {
      level: 'Especialización',
      title: 'Especialista en Gerencia Financiera',
      institution: 'Pontificia Universidad Javeriana',
      period: '2022',
    },
    {
      level: 'Pregrado',
      title: 'Ingeniero Industrial',
      institution: 'Universidad Autónoma del Caribe',
      period: '2007',
    },
  ];

  readonly certs: Cert[] = [
    {
      year: '2024',
      text: 'Innovación estratégica, gestión de proyectos, innovación empresarial, inteligencia artificial y marketing',
      issuer: 'UIIX',
    },
    {
      year: '2021',
      text: 'Pensamiento estratégico, mentoring ejecutivo y analítica para directivos',
      issuer: 'Pontificia Universidad Javeriana',
    },
    {
      year: '2018',
      text: 'Scrum Master Professional Certificate (SMPC)',
      issuer: 'CertiProf',
    },
    {
      year: '2013',
      text: 'Lean Six Sigma y Business Process Management',
      issuer: 'Pontificia Universidad Javeriana',
    },
  ];

  readonly teaching: Teaching[] = [
    { institution: 'Universidad Cooperativa de Colombia', role: 'Profesor de Ingeniería Industrial', period: '2026 – Actualidad' },
    { institution: 'Universidad Manuela Beltrán', role: 'Docente de Ingeniería Industrial', period: '2025' },
    { institution: 'Corporación Unificada Nacional', role: 'Docente de Ingeniería Industrial', period: '2023 – 2025' },
  ];

  onVisibilityChange(visible: boolean): void {
    if (visible && !this.isVisible()) {
      this.isVisible.set(true);
      this.analytics.trackSectionView('education');
    }
  }
}
