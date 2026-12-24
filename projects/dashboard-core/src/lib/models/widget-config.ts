import { Type } from '@angular/core';

export const EMPTY_WIDGET_ID = -1;

export interface Widgets {
  id: number;
  label?: string;
  content: Type<unknown>;
  rows?: number;
  columns?: number;
  inputs?: Record<string, unknown>;
  backgroundColor?: string;
  color?: string;
}
