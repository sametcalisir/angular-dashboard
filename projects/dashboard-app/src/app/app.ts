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

  private readonly defaultWidgetIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  constructor() {
    const widgets = [
      {
        id: 1,
        label: 'Total Revenue',
        content: Revenue,
        rows: 2,
        columns: 3,
        backgroundColor: '#FFFFFF',
        inputs: {
          variant: 'kpi',
          amount: '$128,450',
          change: '+12.8%',
          changeType: 'positive',
          subtitle: 'Compared to last month',
        },
      },
      {
        id: 2,
        label: 'Total Orders',
        content: Revenue,
        rows: 2,
        columns: 3,
        backgroundColor: '#FFFFFF',
        inputs: {
          variant: 'kpi',
          amount: '1,284',
          change: '+8.4%',
          changeType: 'positive',
          subtitle: 'Completed & active orders',
        },
      },
      {
        id: 3,
        label: 'Active Customers',
        content: Revenue,
        rows: 2,
        columns: 3,
        backgroundColor: '#FFFFFF',
        inputs: {
          variant: 'kpi',
          amount: '3,642',
          change: '+5.2%',
          changeType: 'positive',
          subtitle: 'Active in the last 30 days',
        },
      },
      {
        id: 4,
        label: 'Pending Orders',
        content: Revenue,
        rows: 2,
        columns: 3,
        backgroundColor: '#FFFFFF',
        inputs: {
          variant: 'kpi',
          amount: '86',
          change: '14 urgent',
          changeType: 'neutral',
          subtitle: 'Awaiting fulfillment',
        },
      },
      {
        id: 5,
        label: 'Monthly Revenue',
        content: Revenue,
        rows: 3,
        columns: 6,
        backgroundColor: '#FFFFFF',
        inputs: {
          variant: 'bars',
          subtitle: 'Revenue trend across the last 6 months (USD)',
          bars: [
            { label: 'Jan', value: 58, displayValue: '$18k' },
            { label: 'Feb', value: 64, displayValue: '$20k' },
            { label: 'Mar', value: 72, displayValue: '$22k' },
            { label: 'Apr', value: 68, displayValue: '$21k' },
            { label: 'May', value: 84, displayValue: '$25k' },
            { label: 'Jun', value: 96, displayValue: '$29k' },
          ],
        },
      },
      {
        id: 6,
        label: 'Sales Performance',
        content: Revenue,
        rows: 3,
        columns: 6,
        backgroundColor: '#FFFFFF',
        inputs: {
          variant: 'progress',
          subtitle: 'Channel contribution toward quarterly target',
          metrics: [
            { label: 'Direct Web', value: '$54,200 (42%)', percent: 42 },
            { label: 'Enterprise Plans', value: '$38,540 (30%)', percent: 30 },
            { label: 'Partner Network', value: '$21,830 (17%)', percent: 17 },
            { label: 'Referral Program', value: '$13,880 (11%)', percent: 11 },
          ],
        },
      },
      {
        id: 7,
        label: 'Recent Activity',
        content: Revenue,
        rows: 3,
        columns: 6,
        backgroundColor: '#FFFFFF',
        inputs: {
          variant: 'list',
          items: [
            {
              title: 'Order #4821 — Annual Pro License',
              subtitle: '2 minutes ago • Northwind Demo Co.',
              value: '$2,400',
              badge: 'Paid',
            },
            {
              title: 'New Enterprise Workspace Created',
              subtitle: '18 minutes ago • 25 seats provisioned',
              value: 'Active',
              badge: 'Onboarding',
            },
            {
              title: 'Order #4819 — Team Plan Upgrade',
              subtitle: '1 hour ago • Contoso Sample Ltd.',
              value: '$890',
              badge: 'Completed',
            },
            {
              title: 'Invoice #1094 Settled',
              subtitle: '3 hours ago • Automated billing',
              value: '$1,650',
              badge: 'Verified',
            },
          ],
        },
      },
      {
        id: 8,
        label: 'Top Products',
        content: Revenue,
        rows: 3,
        columns: 6,
        backgroundColor: '#FFFFFF',
        inputs: {
          variant: 'list',
          items: [
            {
              title: 'Analytics Suite Pro',
              subtitle: '412 active subscriptions',
              value: '$49,440',
              badge: '#1',
            },
            {
              title: 'Cloud Storage Pack',
              subtitle: '328 active subscriptions',
              value: '$29,520',
              badge: '#2',
            },
            {
              title: 'Automation Add-on',
              subtitle: '245 active subscriptions',
              value: '$26,950',
              badge: '#3',
            },
            {
              title: 'Dedicated Support Tier',
              subtitle: '118 active subscriptions',
              value: '$22,540',
              badge: '#4',
            },
          ],
        },
      },
      {
        id: 9,
        label: 'Order Status',
        content: Revenue,
        rows: 3,
        columns: 6,
        backgroundColor: '#FFFFFF',
        inputs: {
          variant: 'progress',
          subtitle: 'Distribution of 1,284 total orders',
          metrics: [
            { label: 'Delivered', value: '912 orders (71%)', percent: 71 },
            { label: 'Shipped', value: '180 orders (14%)', percent: 14 },
            { label: 'Processing', value: '106 orders (8%)', percent: 8 },
            { label: 'Pending', value: '86 orders (7%)', percent: 7 },
          ],
        },
      },
      {
        id: 10,
        label: 'Customer Overview',
        content: Revenue,
        rows: 3,
        columns: 6,
        backgroundColor: '#FFFFFF',
        inputs: {
          variant: 'summary',
          subtitle: 'Key retention and account health metrics',
          stats: [
            { label: 'New Signups', value: '418', note: '+9.4% this month' },
            { label: 'Retention Rate', value: '94.6%', note: '+1.2 pts YoY' },
            { label: 'Avg. Order Value', value: '$100.04', note: '+4.1% MoM' },
            { label: 'CSAT Score', value: '4.8 / 5', note: '620 responses' },
          ],
        },
      },
    ];

    widgets.forEach((widget) => this.dashboardManager.registerWidget(widget));

    this.loadCustomThemes();
  }

  ngOnInit() {
    this.dashboardManager.fetchWidgets(this.defaultWidgetIds);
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
