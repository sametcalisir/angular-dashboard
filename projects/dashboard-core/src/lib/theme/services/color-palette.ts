import { effect, Injectable, signal } from '@angular/core';
import { ColorTheme } from '../models/theme-config';

@Injectable({
  providedIn: 'root',
})
export class ColorPalette {
  private themes: ColorTheme[] = [];

  currentTheme = signal<ColorTheme | null>(null);

  setThemes(customThemes: ColorTheme[]): void {
    this.themes = customThemes;
    if (this.themes.length > 0 && !this.currentTheme()) {
      this.currentTheme.set(this.themes[0]);
    }
  }

  getThemes(): ColorTheme[] {
    return this.themes;
  }

  setTheme(themeId: string): void {
    const theme = this.themes.find((t) => t.id === themeId);
    if (theme) {
      this.currentTheme.set(theme);
    }
  }

  updateThemeClass = effect(() => {
    const theme = this.currentTheme();
    if (theme) {
      document.body.classList.remove(
        ...this.themes.map((t) => `${t.id}-theme`)
      );
      document.body.classList.add(`${theme.id}-theme`);
    }
  });
}
