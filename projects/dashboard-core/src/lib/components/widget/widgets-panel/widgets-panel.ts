import { Component, inject } from '@angular/core';
import { CdkDrag, CdkDragPlaceholder } from '@angular/cdk/drag-drop';
import { MatIconModule } from '@angular/material/icon';
import { DashboardManager } from '../../../services/dashboard-manager';

@Component({
  selector: 'lib-widgets-panel',
  imports: [MatIconModule, CdkDrag, CdkDragPlaceholder],
  templateUrl: './widgets-panel.html',
  styleUrl: './widgets-panel.scss',
})
export class WidgetsPanel {
  dashboardManager = inject(DashboardManager);
}
