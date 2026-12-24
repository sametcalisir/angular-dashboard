import { Component, inject, signal } from '@angular/core';
import { CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { WidgetsPanel } from '../../widget/widgets-panel/widgets-panel';
import { DashboardManager } from '../../../services/dashboard-manager';

@Component({
  selector: 'lib-dashboard-header',
  imports: [
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
    CdkDropList,
    WidgetsPanel,
  ],
  templateUrl: './dashboard-header.html',
  styleUrl: './dashboard-header.scss',
})
export class DashboardHeader {
  dashboardManager = inject(DashboardManager);

  widgetsOpen = signal(false);

  widgetPutBack(event: CdkDragDrop<number, number, number | undefined>) {
    const { previousContainer } = event;
    if (previousContainer.data !== undefined) {
      this.dashboardManager.removeWidget(previousContainer.data);
    }
  }
}
