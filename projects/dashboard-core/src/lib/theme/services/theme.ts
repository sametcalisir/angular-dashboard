import { computed, effect, Injectable, signal } from '@angular/core';
import { ThemeMode } from '../models/theme-config';

@Injectable({
  providedIn: 'root',
})
export class Theme {
  private appTheme = signal<'light' | 'dark'>('light');

  private themes: ThemeMode[] = [
    { name: 'light', icon: 'light_mode' },
    { name: 'dark', icon: 'dark_mode' },
  ];

  selectedTheme = computed(() =>
    this.themes.find((theme) => theme.name === this.appTheme())
  );

  getThemes() {
    return this.themes;
  }

  setTheme(theme: 'light' | 'dark') {
    this.appTheme.set(theme);
  }

  constructor() {
    effect(() => {
      const appTheme = this.appTheme();
      document.body.style.setProperty('color-scheme', appTheme);
      document.body.setAttribute('data-ag-theme-mode', appTheme);
    });
  }
}
