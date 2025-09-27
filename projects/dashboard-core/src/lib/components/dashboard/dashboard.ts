import { Component, ElementRef, inject, viewChild } from '@angular/core';
import {
  CdkDragDrop,
  CdkDropList,
  CdkDropListGroup,
} from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Widget } from '../widget/widget';
import { DashboardHeader } from './dashboard-header/dashboard-header';
import { DashboardManager } from '../../services/dashboard-manager';
import { wrapGrid } from 'animate-css-grid';

@Component({
  selector: 'lib-dashboard',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    CdkDropList,
    CdkDropListGroup,
    DashboardHeader,
    Widget,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  dashboardManager = inject(DashboardManager);

  dashboard = viewChild.required<ElementRef>('dashboard');

  // Life cycle hook
  ngOnInit() {
    wrapGrid(this.dashboard().nativeElement, { duration: 300 });
  }

  // Handling Drop Events and Updating Widget Positions
  drop(event: CdkDragDrop<number, any>) {
    const {
      previousContainer,
      container,
      item: { data },
    } = event;

    if (data) {
      this.dashboardManager.insertWidgetAtPosition(data, container.data);
      return;
    }
    this.dashboardManager.updateWidgetPosition(
      previousContainer.data,
      container.data
    );
  }
}
