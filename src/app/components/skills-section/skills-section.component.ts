import { Component, inject, signal } from '@angular/core';
import { IntersectionObserverDirective } from '../../directives/intersection-observer.directive';
import { AnalyticsService } from '../../services/analytics.service';

interface SkillGroup {
  title: string;
  description: string;
  items: string[];
}

@Component({
  standalone: true,
  selector: 'app-skills-section',
  imports: [IntersectionObserverDirective],
  templateUrl: './skills-section.component.html',
  styleUrls: ['./skills-section.component.scss'],
})
export class SkillsSectionComponent {
  private readonly analytics = inject(AnalyticsService);
  readonly isVisible = signal<boolean>(false);

  readonly groups: SkillGroup[] = [
    {
      title: 'Gestión empresarial y metodologías',
      description: 'Marcos para planear, ejecutar y mejorar con disciplina.',
      items: ['PMBOK', 'PMO', 'BPMN 2.0', 'Lean Six Sigma', 'Scrum', 'Kanban', 'Gestión de KPI', 'Gestión del cambio'],
    },
    {
      title: 'Tecnología, analítica e innovación',
      description: 'Herramientas para automatizar, medir y decidir con datos.',
      items: ['IA generativa (GenAI)', 'Automatización inteligente', 'Business Intelligence (BI)', 'Jira', 'Azure DevOps', 'Arquitectura empresarial'],
    },
  ];

  readonly languages = [
    { name: 'Español', level: 'Nativo', value: 100 },
    { name: 'Inglés', level: 'B2 · Intermedio alto', value: 75 },
  ];

  onVisibilityChange(visible: boolean): void {
    if (visible && !this.isVisible()) {
      this.isVisible.set(true);
      this.analytics.trackSectionView('skills');
    }
  }
}
