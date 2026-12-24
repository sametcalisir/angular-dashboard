import { Component, input } from '@angular/core';

export interface BarMetric {
  label: string;
  value: number;
  displayValue: string;
}

export interface ProgressMetric {
  label: string;
  value: string;
  percent: number;
}

export interface ListItem {
  title: string;
  subtitle?: string;
  value: string;
  badge?: string;
}

export interface SummaryStat {
  label: string;
  value: string;
  note?: string;
}

export type RevenueVariant = 'kpi' | 'bars' | 'progress' | 'list' | 'summary';

@Component({
  selector: 'app-revenue',
  imports: [],
  templateUrl: './revenue.html',
  styleUrl: './revenue.scss',
})
export class Revenue {
  variant = input<RevenueVariant>('kpi');
  amount = input<string>('');
  change = input<string>('');
  changeType = input<'positive' | 'negative' | 'neutral'>('neutral');
  subtitle = input<string>('');
  bars = input<BarMetric[]>([]);
  metrics = input<ProgressMetric[]>([]);
  items = input<ListItem[]>([]);
  stats = input<SummaryStat[]>([]);
}
