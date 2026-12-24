import {
  Component,
  ElementRef,
  HostBinding,
  HostListener,
  inject,
  input,
  OnDestroy,
  output,
  signal,
} from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import {
  CdkDrag,
  CdkDragHandle,
  CdkDragPlaceholder,
} from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { WidgetOptions } from './widget-options/widget-options';
import { EMPTY_WIDGET_ID, Widgets } from '../../models/widget-config';
import { DashboardManager } from '../../services/dashboard-manager';

export type ResizeDirection = 'e' | 's' | 'se';

const GRID_COLUMNS = 12;
const GRID_GAP = 16;
const GRID_ROW_HEIGHT = 100;

@Component({
  selector: 'lib-widget',
  imports: [
    NgComponentOutlet,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    CdkDrag,
    CdkDragHandle,
    CdkDragPlaceholder,
    WidgetOptions,
  ],
  templateUrl: './widget.html',
  styleUrl: './widget.scss',
})
export class Widget implements OnDestroy {
  readonly emptyWidgetId = EMPTY_WIDGET_ID;

  data = input.required<Widgets>();
  interactionStateChange = output<boolean>();

  private dashboardManager = inject(DashboardManager);
  private elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  // Widget seçeneklerinin görünürlüğünü kontrol eder.
  showOptions = signal(false);
  isResizing = signal(false);

  tempColumns = signal<number | null>(null);
  tempRows = signal<number | null>(null);
  ghostWidthPx = signal<number | null>(null);
  ghostHeightPx = signal<number | null>(null);

  private startWidth = 0;
  private startHeight = 0;
  private startPointerX = 0;
  private startPointerY = 0;
  private activeDirection: ResizeDirection | null = null;
  private capturedTarget: HTMLElement | null = null;
  private capturedPointerId: number | null = null;

  // Gerçek widget konumunu korur; resize boyunca komşu widget'lar yer değiştirmez
  @HostBinding('style.grid-area')
  get gridArea(): string {
    const rows = this.data()?.rows ?? 2;
    const cols = this.data()?.columns ?? 6;
    return `span ${rows} / span ${cols}`;
  }

  @HostBinding('class.is-resizing-host')
  get isResizingHost(): boolean {
    return this.isResizing();
  }

  onResizePointerDown(event: PointerEvent, direction: ResizeDirection) {
    event.preventDefault();
    event.stopPropagation();

    this.activeDirection = direction;
    this.isResizing.set(true);
    this.interactionStateChange.emit(true);

    const rect = this.elementRef.nativeElement.getBoundingClientRect();
    this.startWidth = rect.width;
    this.startHeight = rect.height;
    this.startPointerX = event.clientX;
    this.startPointerY = event.clientY;

    const initialCols = this.data().columns ?? 6;
    const initialRows = this.data().rows ?? 2;
    this.tempColumns.set(initialCols);
    this.tempRows.set(initialRows);
    this.ghostWidthPx.set(rect.width);
    this.ghostHeightPx.set(rect.height);

    const target = event.currentTarget as HTMLElement | null;
    if (target && typeof target.setPointerCapture === 'function') {
      try {
        target.setPointerCapture(event.pointerId);
        this.capturedTarget = target;
        this.capturedPointerId = event.pointerId;
      } catch {
        this.capturedTarget = null;
        this.capturedPointerId = null;
      }
    }
  }

  @HostListener('document:pointermove', ['$event'])
  onDocumentPointerMove(event: PointerEvent) {
    if (!this.activeDirection) return;
    this.doResize(event.clientX, event.clientY);
  }

  @HostListener('document:pointerup')
  onDocumentPointerUp() {
    if (!this.activeDirection) return;
    this.finishResize();
  }

  @HostListener('document:pointercancel')
  onDocumentPointerCancel() {
    if (!this.activeDirection) return;
    this.cancelResize();
  }

  ngOnDestroy() {
    if (this.activeDirection || this.isResizing()) {
      this.cancelResize();
    }
  }

  private doResize(clientX: number, clientY: number) {
    const parent = this.elementRef.nativeElement.closest('.dashboard-widgets');
    if (!parent) return;

    const deltaX = clientX - this.startPointerX;
    const deltaY = clientY - this.startPointerY;

    const containerWidth = parent.clientWidth;
    const singleColumnWidth =
      (containerWidth - (GRID_COLUMNS - 1) * GRID_GAP) / GRID_COLUMNS;
    if (singleColumnWidth <= 0) return;

    if (this.activeDirection === 'e' || this.activeDirection === 'se') {
      const currentWidth = Math.max(
        singleColumnWidth,
        this.startWidth + deltaX
      );
      const newCols = Math.round(
        (currentWidth + GRID_GAP / 2) / (singleColumnWidth + GRID_GAP)
      );
      const clampedCols = Math.min(Math.max(newCols, 1), GRID_COLUMNS);
      this.tempColumns.set(clampedCols);
      this.ghostWidthPx.set(
        clampedCols * singleColumnWidth + (clampedCols - 1) * GRID_GAP
      );
    }

    if (this.activeDirection === 's' || this.activeDirection === 'se') {
      const currentHeight = Math.max(
        GRID_ROW_HEIGHT,
        this.startHeight + deltaY
      );
      const newRows = Math.round(
        (currentHeight + GRID_GAP / 2) / (GRID_ROW_HEIGHT + GRID_GAP)
      );
      const clampedRows = Math.max(newRows, 1);
      this.tempRows.set(clampedRows);
      this.ghostHeightPx.set(
        clampedRows * GRID_ROW_HEIGHT + (clampedRows - 1) * GRID_GAP
      );
    }
  }

  private finishResize() {
    const finalCols = this.tempColumns();
    const finalRows = this.tempRows();

    if (finalCols !== null || finalRows !== null) {
      this.dashboardManager.updateWidget(this.data().id, {
        columns: finalCols ?? this.data().columns,
        rows: finalRows ?? this.data().rows,
      });
    }

    this.resetResizeState();
  }

  private cancelResize() {
    this.resetResizeState();
  }

  private resetResizeState() {
    this.releaseCapture();
    this.tempColumns.set(null);
    this.tempRows.set(null);
    this.ghostWidthPx.set(null);
    this.ghostHeightPx.set(null);
    this.isResizing.set(false);
    this.activeDirection = null;
    this.interactionStateChange.emit(false);
  }

  private releaseCapture() {
    if (this.capturedTarget && this.capturedPointerId !== null) {
      try {
        if (
          typeof this.capturedTarget.hasPointerCapture === 'function' &&
          this.capturedTarget.hasPointerCapture(this.capturedPointerId)
        ) {
          this.capturedTarget.releasePointerCapture(this.capturedPointerId);
        }
      } catch {
        // Pointer capture tarayıcı tarafından serbest bırakılmış olabilir
      }
    }
    this.capturedTarget = null;
    this.capturedPointerId = null;
  }
}
