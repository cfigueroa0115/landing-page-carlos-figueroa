import { Component, inject, signal, computed, NgZone, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ThemeService } from '../../services/theme.service';
import { IntersectionObserverDirective } from '../../directives/intersection-observer.directive';
import { AnalyticsService } from '../../services/analytics.service';

interface Role {
  id: string;
  company: string;
  client?: string;
  period: string;
  title: string;
  summary: string;
  highlights: string[];
  kpiValue: string;
  kpiLabel: string;
  awards?: string[];
}

interface PastRole {
  company: string;
  period: string;
  title: string;
}

interface Consulting {
  id: string;
  company: string;
  client: string;
  year: string;
  title: string;
  value: number;
  metricLabel: string;
  description: string;
  tags: string[];
}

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
  readonly isVisible = signal<boolean>(false);
  readonly consultingVisible = signal<boolean>(false);
  readonly consultingId = signal<string>('defensoria');
  readonly shown = signal<number>(0);
  readonly cycle = signal<number>(0);

  private timer: ReturnType<typeof setInterval> | null = null;
  private rafId: number | null = null;
  private inView = false;
  readonly selectedId = signal<string>('bolivar');

  readonly roles: Role[] = [
    {
      id: 'dixmasoft',
      company: 'Dixmasoft Technology',
      client: 'Cliente: Seguros Alfa',
      period: 'Sep 2026 – Actualidad',
      title: 'Profesional Especializado de Negocio y Funcional · Canales digitales',
      summary: 'Lidero la evolución estratégica de la oferta digital en el sector asegurador, con foco en experiencia del cliente, competitividad y rentabilidad.',
      highlights: [
        'Defino la visión de producto, las hojas de ruta y la priorización de iniciativas por viabilidad económica e impacto estratégico.',
        'Identifico oportunidades de crecimiento en productos digitales, bancaseguros y modelos affinity.',
        'Coordino negocio, tecnología, arquitectura, UX y proveedores con indicadores de desempeño y gestión de riesgos.',
      ],
      kpiValue: 'COP 100 M',
      kpiLabel: 'margen de contribución incremental',
    },
    {
      id: 'bolivar',
      company: 'Compañía de Seguros Bolívar',
      period: '2023 – 2026',
      title: 'Product Owner Senior · Builder Strategist',
      summary: 'Lideré la transformación empresarial, la modernización de sistemas críticos y la evolución de productos digitales.',
      highlights: [
        'Modernicé el sistema corporativo de gestión documental: 95% de mejora en eficiencia operativa.',
        'Implementé facturación electrónica y autogestión comercial: 80% menos tiempo de procesamiento.',
        'Impulsé IA aplicada al negocio, automatización inteligente y gestión de portafolios por rentabilidad y escalabilidad.',
      ],
      kpiValue: 'COP 610 M',
      kpiLabel: 'en beneficios económicos anuales',
      awards: ['Ganador iniciativa Duplicados Cero', 'Ganador Hackathon Kiro AWS'],
    },
    {
      id: 'beneficiar',
      company: 'Beneficiar Entidad Cooperativa',
      period: '2019 – 2023',
      title: 'Director de Organización y Métodos',
      summary: 'Dirigí la transformación del modelo operativo con reporte directo a Gerencia General, sobre procesos, proyectos y tecnología.',
      highlights: [
        'Diseñé el modelo de operaciones inteligentes SmartOps: 90% de incremento en eficiencia operativa.',
        'Dirigí portafolios estratégicos de transformación, priorizando inversiones y modernización de servicios financieros.',
        'Impulsé el gobierno de procesos y la gestión del desempeño alineados con los objetivos del negocio.',
      ],
      kpiValue: 'COP 218 M',
      kpiLabel: 'en beneficios económicos anuales',
    },
    {
      id: 'outsourcing',
      company: 'Outsourcing S.A.',
      period: '2017 – 2019',
      title: 'Jefe de Mejoramiento Continuo',
      summary: 'Lideré el mejoramiento continuo, la automatización empresarial y la planeación de capacidad del modelo de servicios.',
      highlights: [
        'Automaticé procesos críticos: 85% de incremento en eficiencia operacional transversal.',
        'Gestioné un crecimiento del 86% en solicitudes de servicio con modelos de planeación de capacidad.',
        'Logré 100% de cumplimiento en gestión y cierre de proyectos, con 92,6% de calidad en soluciones entregadas.',
      ],
      kpiValue: 'COP 180 M',
      kpiLabel: 'en beneficios económicos anuales',
    },
    {
      id: 'indra',
      company: 'Indra - Tecnocom',
      period: '2013 – 2016',
      title: 'Jefe de Proyectos TI · Innovación financiera',
      summary: 'Dirigí proyectos de innovación financiera y desarrollo de productos digitales con equipos multidisciplinarios.',
      highlights: [
        'Lideré soluciones fintech: originación de crédito, pagos electrónicos y pagarés desmaterializados, con 98% de satisfacción.',
        'Alcancé 97,6% de calidad en entregables y 98,3% de eficiencia en gestión, despliegue y cierre.',
        'Logré 94% de adopción corporativa de las soluciones digitales.',
      ],
      kpiValue: 'COP 360 M',
      kpiLabel: 'por proyecto (célula de seis meses)',
    },
  ];

  readonly selected = computed(() => this.roles.find((r) => r.id === this.selectedId()) ?? this.roles[0]);

  readonly pastRoles: PastRole[] = [
    { company: 'Prodecar Ltda.', period: '2006 – 2010', title: 'Coordinador de Procesos' },
    { company: 'Círculo de Viajes Universal', period: '2010 – 2012', title: 'Profesional de Organización y Métodos' },
    { company: 'CAFAM', period: '2012 – 2013', title: 'Coordinador de Procesos y Operaciones' },
    { company: 'DB-System', period: '2013', title: 'Consultor BPM - PMO' },
  ];

  readonly consulting: Consulting[] = [
    {
      id: 'defensoria',
      company: 'Management and Quality',
      client: 'Defensoría del Pueblo',
      year: '2023',
      title: 'Consultor de procesos',
      value: 40,
      metricLabel: 'Mejora en eficacia operativa',
      description: 'Rediseño de procesos, análisis de brechas y hoja de ruta para modernizar los servicios al ciudadano.',
      tags: ['Rediseño de procesos', 'Análisis de brechas', 'Servicio al ciudadano'],
    },
    {
      id: 'mintic',
      company: 'CEINTE',
      client: 'Ministerio TIC · Fondo Único TIC',
      year: '2021',
      title: 'Especialista en rediseño de procesos',
      value: 35,
      metricLabel: 'Incremento en eficiencia del área tecnológica',
      description: 'Optimización de procesos mediante arquitectura empresarial, interoperabilidad y gestión por procesos.',
      tags: ['Arquitectura empresarial', 'Interoperabilidad', 'Gestión por procesos'],
    },
    {
      id: 'invima',
      company: 'Profesional independiente',
      client: 'INVIMA',
      year: '2014 – 2016',
      title: 'Consultor especializado',
      value: 88.5,
      metricLabel: 'Tasa de éxito en procesos automatizados',
      description: 'Reingeniería de procesos organizacionales, automatización y coordinación técnica.',
      tags: ['Reingeniería', 'Automatización', 'Coordinación técnica'],
    },
  ];

  readonly currentConsulting = computed(
    () => this.consulting.find((c) => c.id === this.consultingId()) ?? this.consulting[0],
  );

  readonly shownText = computed(() =>
    this.shown().toLocaleString('es-CO', { maximumFractionDigits: 1, minimumFractionDigits: 0 }),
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
    const last = this.roles.length - 1;
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    if (next < 0) return;

    event.preventDefault();
    this.select(this.roles[next].id);
    const tabs = (event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>('[role="tab"]');
    tabs?.[next]?.focus();
  }

  // ---- Consultoría: selector dinámico con rotación automática ----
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
    const last = this.consulting.length - 1;
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index === 0 ? last : index - 1;
    if (next < 0) return;
    event.preventDefault();
    this.selectConsulting(this.consulting[next].id);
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
          const i = this.consulting.findIndex((c) => c.id === this.consultingId());
          this.selectConsulting(this.consulting[(i + 1) % this.consulting.length].id, false);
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