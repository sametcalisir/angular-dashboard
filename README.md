# Angular Dashboard

## Project Overview

Angular Dashboard is an Angular 21 multi-project workspace containing a reusable dashboard library (`dashboard-core`) and a Business Analytics demo application (`dashboard-app`). It provides a 12-column CSS Grid dashboard built with Angular Signals, Angular Material, Angular CDK Drag & Drop, live PointerEvent widget resizing, dynamic component inputs, and client-side `localStorage` persistence.

## Features

- **12-Column CSS Grid Layout:** Fixed 12-column grid (`100px` auto rows, `16px` gap) with smooth layout animations powered by `animate-css-grid`.
- **Interactive PointerEvent Resizing:** East (E), South (S), and South-East (SE) resize handles with `1–12` column and minimum `1` row clamping.
- **Snap Ghost & Grid Overlay:** Visual-only target size preview (Snap Ghost) and aligned 12-column grid overlay during resize interactions without shifting neighboring widgets until release.
- **CDK Drag and Drop:** Drag widgets from the collapsible panel into any dashboard position, reorder widgets within the grid, or drag widgets back to the panel to remove them.
- **Dynamic Component Inputs:** Pass typed input objects (`Record<string, unknown>`) into rendered widget components through `NgComponentOutlet` (`[ngComponentOutletInputs]`).
- **Widget Configuration Overlay:** Quick-select width presets (`3, 6, 9, 12`), height presets (`1, 2, 3, 4`), left/right movement, and widget removal.
- **Safe `localStorage` Persistence:** Persists widget layout, order, dimensions, and inputs with catalog hydration guards and corrupt-data fallback.
- **Light-Only Theme & 6 Color Palettes:** Clean Light-only Material 3 interface with runtime switching across 6 color palettes.
- **Business Analytics Demo Dashboard:** Clean first-visit experience preloaded with 10 synthetic business analytics widgets.

## Dashboard Preview

On a first visit (when `localStorage` has no saved layout), `dashboard-app` loads the **Business Analytics Dashboard** with 10 synthetic demo widgets rendered via the reusable `Revenue` component (`projects/dashboard-app/src/app/components/revenue`):

| ID | Widget Title | Size (Cols × Rows) | Variant | Synthetic Demo Content |
|---|---|---|---|---|
| 1 | Total Revenue | 3 × 2 | `kpi` | `$128,450` (`+12.8%`) |
| 2 | Total Orders | 3 × 2 | `kpi` | `1,284` (`+8.4%`) |
| 3 | Active Customers | 3 × 2 | `kpi` | `3,642` (`+5.2%`) |
| 4 | Pending Orders | 3 × 2 | `kpi` | `86` (`14 urgent`) |
| 5 | Monthly Revenue | 6 × 3 | `bars` | 6-month revenue trend (CSS-based bar visual) |
| 6 | Sales Performance | 6 × 3 | `progress` | Channel contribution breakdown (CSS-based progress bars) |
| 7 | Recent Activity | 6 × 3 | `list` | Recent synthetic order and billing events |
| 8 | Top Products | 6 × 3 | `list` | Top 4 synthetic product subscriptions |
| 9 | Order Status | 6 × 3 | `progress` | Order distribution across delivery statuses |
| 10 | Customer Overview | 6 × 3 | `summary` | New Signups, Retention Rate, Avg. Order Value, CSAT |

> **Note:** All displayed metrics are synthetic client-side demo data. **Monthly Revenue** and **Sales Performance** are rendered with lightweight CSS-based bar and progress visuals rather than an external charting library.

## Screenshots

### Dashboard Overview
![Business Analytics Dashboard Overview](docs/screenshots/dashboard-overview.png)

### Dashboard Widgets
![Business Analytics Dashboard Widgets](docs/screenshots/dashboard-widgets.png)

### Widget Customization
![Widget Size and Position Configuration](docs/screenshots/dashboard-customization.png)

### Color Palettes (Light-Only Theme)
![Color Palette Switcher with 6 Palettes](docs/screenshots/dashboard-color-palettes.png)

## Architecture

The workspace defines two projects in `angular.json`:

- **`dashboard-core` (Library — `projects/dashboard-core`):** Standalone dashboard components (`Dashboard`, `DashboardHeader`, `Widget`, `WidgetOptions`, `WidgetsPanel`, `WidgetsEmpty`), layout shell components (`Toolbar`, `Sidenav`), Signals-based `DashboardManager`, `ColorPalette` service, and the `Widgets` configuration model.
- **`dashboard-app` (Application — `projects/dashboard-app`):** NgModule-bootstrapped host application (`AppModule`) providing the toolbar and collapsible sidenav shell, registering the 10 Business Analytics catalog widgets using `Revenue`, configuring the 6 Material 3 color palettes, and routing `/dashboard` to `Dashboard`.

### Public API (`projects/dashboard-core/src/public-api.ts`)

`dashboard-core` exports:
- `DashboardCore` / `DashboardCoreModule`
- `Widgets` and `EMPTY_WIDGET_ID` (`models/widget-config`)
- `DashboardManager` (`services/dashboard-manager`)
- `Dashboard` (`components/dashboard/dashboard`)

## Usage

Register custom widget components in the catalog and hydrate persisted layouts through `DashboardManager`:

```ts
import { Component, inject, OnInit } from '@angular/core';
import { DashboardManager } from 'dashboard-core';
import { Revenue } from './components/revenue/revenue';

@Component({ /* ... */ })
export class AppComponent implements OnInit {
  private dashboardManager = inject(DashboardManager);

  ngOnInit(): void {
    this.dashboardManager.registerWidget({
      id: 1,
      label: 'Total Revenue',
      content: Revenue,
      columns: 3,
      rows: 2,
      backgroundColor: '#FFFFFF',
      inputs: { variant: 'kpi', amount: '$128,450', change: '+12.8%', changeType: 'positive' },
    });
    this.dashboardManager.fetchWidgets([1]);
  }
}
```

## Dynamic Widgets

Widgets are registered in the catalog via `DashboardManager.registerWidget(...)` using the `Widgets` interface:

```ts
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
```

- **`widgets` signal:** Registered widget catalog.
- **`addedWidgets` signal:** Widgets currently active on the dashboard grid.
- **`widgetsToAdd` computed signal:** Remaining catalog widgets available in `WidgetsPanel`.
- **Dynamic Component Inputs:** `Widget` renders each component with `<ng-container [ngComponentOutlet]="data().content" [ngComponentOutletInputs]="data().inputs">`, propagating input changes reactively and merging persisted inputs with catalog defaults on reload.
- **Empty State Handling:** Removing the final widget displays `WidgetsEmpty` using the dedicated sentinel ID `EMPTY_WIDGET_ID = -1`. Auto-generated widget IDs are always positive (`>= 1`), preventing ID collisions.

## Drag and Drop

Implemented with Angular CDK (`CdkDropListGroup`, `CdkDropList`, `CdkDrag`, `CdkDragHandle`, `CdkDragPlaceholder`) and `animate-css-grid`:

- **Add from Panel:** Drag a widget from `WidgetsPanel` onto a dashboard slot (`insertWidgetAtPosition`).
- **Reorder in Grid:** Drag any widget using its header handle (`cdkDragHandle`) onto another widget (`updateWidgetPosition`).
- **Remove by Put-Back:** Drag a widget from the grid back onto the open `WidgetsPanel` (`widgetPutBack` -> `removeWidget`).
- **Animation Lifecycle:** `wrapGrid` is initialized in `Dashboard.ngOnInit()` and cleaned up via `unwrapGrid()` in `ngOnDestroy()`.

## Widget Resizing

Every non-empty widget exposes three PointerEvent resize handles:

- **East (`.handle-e`):** Resizes `columns` between `1` and `12`.
- **South (`.handle-s`):** Resizes `rows` (minimum `1`).
- **South-East (`.handle-se`):** Resizes both `columns` and `rows` simultaneously.

Key details:
- **Visual-Only Snap Ghost:** During resize, the widget's real `grid-area` remains fixed so neighboring widgets do not shift mid-drag; `.snap-ghost` previews the snapped pixel dimensions and commits the new `columns`/`rows` to `DashboardManager` on `pointerup`.
- **Grid Overlay:** While interacting (`isInteracting()`), a 12-column `.grid-background-overlay` aligned at `inset: 0` highlights grid cells and clears automatically when the interaction ends.
- **Drag Isolation:** `[cdkDragDisabled]="isResizing()"` prevents drag conflicts while resizing.
- **Safe Cleanup:** Pointer capture is acquired and released safely (`setPointerCapture` / `releasePointerCapture`), with full cleanup on `document:pointercancel` and `ngOnDestroy()`.

## Widget Configuration

Clicking the settings icon on a widget opens the `WidgetOptions` overlay:

- **Width presets:** `3`, `6`, `9`, `12` columns.
- **Height presets:** `1`, `2`, `3`, `4` rows.
- **Position controls:** Move widget left (`moveWidgetToLeft`) or right (`moveWidgetToRight`).
- **Delete action:** Remove widget (`removeWidget`), restoring `WidgetsEmpty` when no widgets remain.

## LocalStorage Persistence

`DashboardManager` persists `addedWidgets` to `localStorage` under the `dashboardWidgets` key using an Angular `effect()`:

- **Hydration Guard:** Persistence writes are skipped until `fetchWidgets()` (or a user mutation) completes, preventing premature overwrites before catalog registration finishes.
- **First-Visit Demo Loading:** `fetchWidgets(defaultWidgetIds)` loads the 10 demo widgets **only** when no `dashboardWidgets` entry exists in `localStorage`.
- **User Layout Preservation:** Once saved, any widget deletion (including emptying the dashboard), reordering, or resizing is preserved across reloads without re-adding demo widgets.
- **Corrupt Data Protection:** `JSON.parse` and `localStorage` calls are wrapped in `try/catch` with runtime validation; malformed or unresolvable records fall back safely to `WidgetsEmpty`.

## Light Theme and Color Palettes

The workspace uses a **Light-only** design (`color-scheme: light` enforced in `styles.scss` and across all theme stylesheets). Dark Mode is not supported.

Runtime color palette switching is handled by `ColorPalette` (`projects/dashboard-core/src/lib/theme/services/color-palette.ts`) from the toolbar palette menu across 6 Material 3 palettes in `projects/dashboard-app/src/app/themes/`:

| Palette ID | Display Name | Primary Accent | Default |
|---|---|---|---|
| `green` | Green | `#00796B` | Yes |
| `deep-blue` | Deep Blue | `#1976D2` | No |
| `orange` | Orange | `#E65100` | No |
| `purple` | Purple | `#6200EE` | No |
| `red` | Red | `#C2185B` | No |
| `gray` | Gray | `#555` | No |

## Project Structure

```text
angular-dashboard/
├── angular.json
├── package.json
├── tsconfig.json
├── README.md
└── projects/
    ├── dashboard-core/
    │   ├── ng-package.json
    │   ├── package.json
    │   └── src/
    │       ├── public-api.ts
    │       └── lib/
    │           ├── components/
    │           │   ├── dashboard/
    │           │   │   ├── dashboard.{ts,html,scss}
    │           │   │   └── dashboard-header/
    │           │   ├── sidenav/
    │           │   ├── toolbar/
    │           │   └── widget/
    │           │       ├── widget.{ts,html,scss}
    │           │       ├── widget-options/
    │           │       ├── widgets-empty/
    │           │       └── widgets-panel/
    │           ├── models/
    │           │   └── widget-config.ts
    │           ├── services/
    │           │   └── dashboard-manager.ts
    │           └── theme/
    │               ├── models/theme-config.ts
    │               └── services/color-palette.ts
    └── dashboard-app/
        └── src/
            ├── main.ts
            ├── styles.scss
            └── app/
                ├── app.{ts,html,scss}
                ├── app-module.ts
                ├── app-routing-module.ts
                ├── components/revenue/
                └── themes/
                    ├── themes.css
                    ├── greentheme.css
                    ├── deep-bluetheme.css
                    ├── orangetheme.css
                    ├── purpletheme.css
                    ├── redtheme.css
                    └── graytheme.css
```

## Technology Stack

| Package | Version (`package.json`) | Purpose |
|---|---|---|
| `@angular/core`, `@angular/common`, `@angular/router`, `@angular/forms` | `^21.2.28` | Angular 21 framework & Signals |
| `@angular/material`, `@angular/cdk` | `^21.2.14` | Material 3 UI components & CDK Drag & Drop |
| `animate-css-grid` | `^1.5.1` | CSS Grid layout transitions |
| `rxjs` | `~7.8.0` | Reactive utilities |
| `typescript` | `~5.9.3` | Static typing (`>=5.9.0 <6.0.0`) |
| `@angular/build` / `@angular/cli` / `ng-packagr` | `^21.2.34` / `^21.2.34` / `^21.2.7` | Application & library build toolchain |

## Installation

Prerequisites:
- Node.js `^20.19.0 || ^22.12.0 || ^24.0.0` (Angular 21 compatible)
- npm
- TypeScript `>=5.9.0 <6.0.0` (installed via project devDependencies)

```bash
npm install
```

## Development

Start the local development server:

```bash
npm start
```

Or target `dashboard-app` directly:

```bash
npx ng serve dashboard-app
```

Open `http://localhost:4200/dashboard` in your browser (or open `http://localhost:4200/` and select **Dashboard** from the left sidenav).

## Build

Build the `dashboard-core` library:

```bash
npx ng build dashboard-core
```

Build `dashboard-app` in development mode:

```bash
npx ng build dashboard-app --configuration=development
```

Build `dashboard-app` for production (requires network access for Angular's Google Fonts inlining):

```bash
npx ng build dashboard-app
```

Outputs are generated in `dist/dashboard-core` and `dist/dashboard-app`.
