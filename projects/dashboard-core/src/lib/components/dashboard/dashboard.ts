import {
  Component,
  computed,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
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
import { EMPTY_WIDGET_ID } from '../../models/widget-config';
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
export class Dashboard implements OnInit, OnDestroy {
  dashboardManager = inject(DashboardManager);

  dashboard = viewChild.required<ElementRef<HTMLElement>>('dashboard');

  // Resize etkileşimi aktif mi?
  isInteracting = signal(false);

  private unwrapGridFn: (() => void) | null = null;

  gridCells = computed(() => {
    const widgets = this.dashboardManager.addedWidgets();

    if (widgets.length === 1 && widgets[0].id === EMPTY_WIDGET_ID) {
      return new Array<number>(5 * 12);
    }

    const maxRows = Math.max(
      6,
      widgets.reduce((acc, w) => acc + (w.rows ?? 2), 0)
    );

    return new Array<number>(maxRows * 12);
  });

  ngOnInit() {
    const { unwrapGrid } = wrapGrid(this.dashboard().nativeElement, {
      duration: 300,
    });
    this.unwrapGridFn = unwrapGrid;
  }

  ngOnDestroy() {
    this.unwrapGridFn?.();
    this.unwrapGridFn = null;
  }

  // Handling Drop Events and Updating Widget Positions
  drop(event: CdkDragDrop<number, number, number | undefined>) {
    const {
      previousContainer,
      container,
      item: { data },
    } = event;

    if (data !== undefined) {
      this.dashboardManager.insertWidgetAtPosition(data, container.data);
      return;
    }
    this.dashboardManager.updateWidgetPosition(
      previousContainer.data,
      container.data
    );
  }
}
