import { Injectable, PLATFORM_ID, computed, inject, signal, DOCUMENT } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { CONTENT, Lang } from '../i18n/content';

const STORAGE_KEY = 'cf_lang';

/**
 * Language state for the site (Spanish default, English available).
 *
 * Priority on first visit: ?lang=en|es  >  saved preference  >  browser language.
 * The server-rendered HTML is always Spanish; the language is applied right after
 * hydration (see App) so SSR/prerender output stays stable.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  readonly lang = signal<Lang>('es');
  readonly c = computed(() => CONTENT[this.lang()]);
  readonly locale = computed(() => (this.lang() === 'en' ? 'en-US' : 'es-CO'));

  /** Résumé PDF per language. Point `en` to the English PDF once it is added to /public/assets/documents. */
  readonly cvPath = computed(() => 'assets/documents/cv-carlos-figueroa.pdf');

  /** Detects the visitor's language once, in the browser. */
  init(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.apply(this.detect(), false);
  }

  setLang(lang: Lang): void {
    if (lang === this.lang()) return;
    this.apply(lang, true);
  }

  private detect(): Lang {
    try {
      const param = new URLSearchParams(window.location.search).get('lang');
      if (param === 'en' || param === 'es') return param;
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'es') return saved;
    } catch {
      /* storage may be blocked; fall through */
    }
    return (navigator.language || '').toLowerCase().startsWith('en') ? 'en' : 'es';
  }

  private apply(lang: Lang, persist: boolean): void {
    this.lang.set(lang);
    const meta = CONTENT[lang].meta;

    this.document.documentElement.lang = meta.htmlLang;
    this.title.setTitle(meta.title);
    this.meta.updateTag({ name: 'description', content: meta.description });
    this.meta.updateTag({ property: 'og:title', content: meta.title });
    this.meta.updateTag({ property: 'og:description', content: meta.description });
    this.meta.updateTag({ name: 'twitter:title', content: meta.title });
    this.meta.updateTag({ name: 'twitter:description', content: meta.description });

    if (persist && isPlatformBrowser(this.platformId)) {
      try {
        window.localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        /* ignore */
      }
    }
  }
}
