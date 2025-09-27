import { Component, inject, output } from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { TitleCasePipe } from '@angular/common';
import { Theme } from '../../theme/services/theme';
import { ColorPalette } from '../../theme/services/color-palette';

@Component({
  selector: 'lib-toolbar',
  imports: [MatMenuModule, MatIconModule, MatToolbarModule, TitleCasePipe],
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.scss',
})
export class Toolbar {
  protected themeService = inject(Theme);
  colorPaletteService = inject(ColorPalette);

  toggleSidenav = output<void>();

  onToggleSidenav() {
    this.toggleSidenav.emit();
  }
}
