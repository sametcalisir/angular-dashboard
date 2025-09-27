import { Component, inject, signal } from '@angular/core';
import { Revenue } from './components/revenue/revenue';
import { DashboardManager } from '../../../dashboard-core/src/lib/services/dashboard-manager';
import { ColorPalette } from '../../../dashboard-core/src/lib/theme/services/color-palette';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('dashboard-app');

  private dashboardManager = inject(DashboardManager);
  private colorPalette = inject(ColorPalette);

  constructor() {
    const widgets = [
      {
        id: 1,
        label: 'Ciro',
        content: Revenue,
        rows: 2,
        columns: 2,
        backgroundColor: '#3C467B',
      },
      {
        id: 2,
        label: 'Aylık Satışlar',
        content: Revenue,
        rows: 2,
        columns: 2,
        backgroundColor: '#FA812F',
      },
      {
        id: 3,
        label: 'Gider',
        content: Revenue,
        rows: 2,
        columns: 2,
        backgroundColor: '#E2A16F',
      },
      {
        id: 4,
        label: 'Maaş',
        content: Revenue,
        rows: 2,
        columns: 2,
        backgroundColor: '#59AC77',
      },
    ];

    widgets.forEach((widget) => this.dashboardManager.registerWidget(widget));

    this.loadCustomThemes();
  }

  ngOnInit() {
    this.dashboardManager.fetchWidgets();
  }

  private loadCustomThemes(): void {
    const customThemes = [
      {
        id: 'deep-blue',
        primary: '#1976D2',
        displayName: 'Deep Blue',
      },
      { id: 'green', primary: '#00796B', displayName: 'Green' },
      { id: 'orange', primary: '#E65100', displayName: 'Orange' },
      { id: 'purple', primary: '#6200EE', displayName: 'Purple' },
      { id: 'red', primary: '#C2185B', displayName: 'Red' },
      { id: 'gray', primary: '#555', displayName: 'Gray' },
    ];

    this.colorPalette.setThemes(customThemes);

    // Default theme
    this.colorPalette.setTheme('green');
  }

  // Header
  leftSidenavOpen = true;
  toggleLeftSidenav() {
    this.leftSidenavOpen = !this.leftSidenavOpen;
  }

  // Left sidenav
  isMinimized = false;
  toggleMinimize() {
    this.isMinimized = !this.isMinimized;
  }

  // Minimize fixed
  get drawerWidth(): string {
    return this.isMinimized ? '80px' : '350px';
  }
}
