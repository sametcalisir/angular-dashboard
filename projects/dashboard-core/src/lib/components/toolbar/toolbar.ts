import { Component, inject, output } from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ColorPalette } from '../../theme/services/color-palette';

@Component({
  selector: 'lib-toolbar',
  imports: [MatMenuModule, MatIconModule, MatToolbarModule],
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.scss',
})
export class Toolbar {
  colorPaletteService = inject(ColorPalette);

  toggleSidenav = output<void>();

  onToggleSidenav() {
    this.toggleSidenav.emit();
  }
}
