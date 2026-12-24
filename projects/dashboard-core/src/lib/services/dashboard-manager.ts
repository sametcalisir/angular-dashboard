import { computed, effect, Injectable, signal } from '@angular/core';
import { EMPTY_WIDGET_ID, Widgets } from '../models/widget-config';
import { WidgetsEmpty } from '../components/widget/widgets-empty/widgets-empty';

const STORAGE_KEY = 'dashboardWidgets';

@Injectable({
  providedIn: 'root',
})
export class DashboardManager {
  // Tüm mevcut widgetların listesi (katalog)
  widgets = signal<Widgets[]>([]);

  // Kullanıcının dashboard'a eklediği widgetlar
  addedWidgets = signal<Widgets[]>([this.createEmptyWidget()]);

  // Kullanıcının ekleyebileceği widgetların listesi (addedWidgets'de olmayanlar)
  widgetsToAdd = computed(() => {
    const addedIds = this.addedWidgets().map((w) => w.id);
    return this.widgets().filter((w) => !addedIds.includes(w.id));
  });

  // İlk yüklemede katalog kayıtları tamamlanmadan localStorage'ın ezilmesini önler
  private isHydrated = false;

  /**
   * Yeni widgetı sisteme kaydeder
   * @param widget - Eklenecek widget (id opsiyonel)
   */
  registerWidget(widget: Omit<Widgets, 'id'> & { id?: number }): void {
    const id =
      widget.id !== undefined && widget.id !== EMPTY_WIDGET_ID
        ? widget.id
        : this.generateUniqueId();

    const newWidget: Widgets = {
      ...widget,
      id,
    };

    this.widgets.update((current) => [...current, newWidget]);
  }

  /**
   * Dashboard'a widget ekler
   * @param w - Eklenecek widget
   */
  addWidget(w: Widgets) {
    if (w.id === EMPTY_WIDGET_ID) return;

    this.isHydrated = true;
    const currentWidgets = this.addedWidgets();
    const newWidgets = currentWidgets.filter(
      (widget) => widget.id !== EMPTY_WIDGET_ID
    );
    this.addedWidgets.set([
      ...newWidgets,
      { ...w, inputs: w.inputs ? { ...w.inputs } : undefined },
    ]);
  }

  /**
   * Widgetı günceller
   * @param id - Güncellenecek widget ID'si
   * @param widget - Yeni widget değerleri
   */
  updateWidget(id: number, widget: Partial<Widgets>) {
    if (id === EMPTY_WIDGET_ID) return;

    const index = this.addedWidgets().findIndex((w) => w.id === id);
    if (index !== -1) {
      this.isHydrated = true;
      const newWidgets = [...this.addedWidgets()];
      newWidgets[index] = { ...newWidgets[index], ...widget };
      this.addedWidgets.set(newWidgets);
    }
  }

  /**
   * Widgetı sağa kaydırır (liste sırasında ileri taşır)
   * @param id - Taşınacak widget ID'si
   */
  moveWidgetToRight(id: number) {
    if (id === EMPTY_WIDGET_ID) return;

    const index = this.addedWidgets().findIndex((w) => w.id === id);
    if (index === -1 || index === this.addedWidgets().length - 1) {
      return;
    }

    this.isHydrated = true;
    const newWidgets = [...this.addedWidgets()];
    [newWidgets[index], newWidgets[index + 1]] = [
      { ...newWidgets[index + 1] },
      { ...newWidgets[index] },
    ];

    this.addedWidgets.set(newWidgets);
  }

  /**
   * Widgetı sola kaydırır (liste sırasında geri taşır)
   * @param id - Taşınacak widget ID'si
   */
  moveWidgetToLeft(id: number) {
    if (id === EMPTY_WIDGET_ID) return;

    const index = this.addedWidgets().findIndex((w) => w.id === id);
    if (index <= 0) {
      return;
    }

    this.isHydrated = true;
    const newWidgets = [...this.addedWidgets()];
    [newWidgets[index], newWidgets[index - 1]] = [
      { ...newWidgets[index - 1] },
      { ...newWidgets[index] },
    ];
    this.addedWidgets.set(newWidgets);
  }

  /**
   * Widgetı siler
   * @param id - Silinecek widget ID'si
   */
  removeWidget(id: number) {
    if (id === EMPTY_WIDGET_ID) return;

    this.isHydrated = true;
    const newWidgets = this.addedWidgets().filter(
      (w) => w.id !== id && w.id !== EMPTY_WIDGET_ID
    );

    if (newWidgets.length === 0) {
      this.addedWidgets.set([this.createEmptyWidget()]);
    } else {
      this.addedWidgets.set(newWidgets);
    }
  }

  // Yardımcı metodlar --------------------------------------------------------

  private createEmptyWidget(): Widgets {
    return {
      id: EMPTY_WIDGET_ID,
      content: WidgetsEmpty,
      rows: 5,
      columns: 12,
    };
  }

  // Benzersiz pozitif ID üretir (EMPTY_WIDGET_ID ile çakışmayı önler)
  private generateUniqueId(): number {
    const existingIds = this.widgets()
      .map((w) => w.id)
      .filter((id) => id > 0);
    return Math.max(...existingIds, 0) + 1;
  }

  private isPlainRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  /** Kayıtlı widgetları localStorage'dan yükler; ilk açılışta varsa varsayılan demo widget'ları yükler */
  fetchWidgets(defaultWidgetIds?: number[]) {
    let widgetsAsString: string | null = null;
    try {
      widgetsAsString = localStorage.getItem(STORAGE_KEY);
    } catch {
      this.isHydrated = true;
      this.addedWidgets.set([this.createEmptyWidget()]);
      return;
    }

    if (!widgetsAsString) {
      this.isHydrated = true;
      if (defaultWidgetIds && defaultWidgetIds.length > 0) {
        const initialWidgets: Widgets[] = [];
        for (const id of defaultWidgetIds) {
          if (id === EMPTY_WIDGET_ID) continue;
          const catalogWidget = this.widgets().find((w) => w.id === id);
          if (catalogWidget) {
            initialWidgets.push({
              ...catalogWidget,
              inputs: catalogWidget.inputs
                ? { ...catalogWidget.inputs }
                : undefined,
            });
          }
        }
        if (initialWidgets.length > 0) {
          this.addedWidgets.set(initialWidgets);
          return;
        }
      }
      this.addedWidgets.set([this.createEmptyWidget()]);
      return;
    }

    try {
      const parsed: unknown = JSON.parse(widgetsAsString);
      if (!Array.isArray(parsed)) {
        this.isHydrated = true;
        this.addedWidgets.set([this.createEmptyWidget()]);
        return;
      }

      const hydratedWidgets: Widgets[] = [];

      for (const item of parsed) {
        if (!this.isPlainRecord(item) || typeof item['id'] !== 'number') {
          continue;
        }

        const storedId = item['id'];
        if (storedId === EMPTY_WIDGET_ID) {
          continue;
        }

        const catalogWidget = this.widgets().find((w) => w.id === storedId);
        if (!catalogWidget) {
          continue;
        }

        const storedInputs = this.isPlainRecord(item['inputs'])
          ? item['inputs']
          : undefined;

        const mergedInputs =
          catalogWidget.inputs || storedInputs
            ? { ...(catalogWidget.inputs ?? {}), ...(storedInputs ?? {}) }
            : undefined;

        const rows =
          typeof item['rows'] === 'number' &&
          Number.isFinite(item['rows']) &&
          item['rows'] > 0
            ? item['rows']
            : catalogWidget.rows;

        const columns =
          typeof item['columns'] === 'number' &&
          Number.isFinite(item['columns']) &&
          item['columns'] > 0
            ? item['columns']
            : catalogWidget.columns;

        hydratedWidgets.push({
          ...catalogWidget,
          label:
            typeof item['label'] === 'string'
              ? item['label']
              : catalogWidget.label,
          rows,
          columns,
          backgroundColor:
            typeof item['backgroundColor'] === 'string'
              ? item['backgroundColor']
              : catalogWidget.backgroundColor,
          color:
            typeof item['color'] === 'string'
              ? item['color']
              : catalogWidget.color,
          inputs: mergedInputs,
        });
      }

      this.isHydrated = true;
      this.addedWidgets.set(
        hydratedWidgets.length > 0
          ? hydratedWidgets
          : [this.createEmptyWidget()]
      );
    } catch {
      this.isHydrated = true;
      this.addedWidgets.set([this.createEmptyWidget()]);
    }
  }

  /** Widget değişikliklerini localStorage'a kaydeder */
  saveWidgets = effect(() => {
    const currentWidgets = this.addedWidgets();
    if (!this.isHydrated) return;

    const widgetsWithoutContent: Partial<Widgets>[] = currentWidgets.map(
      (w) => {
        const copy: Partial<Widgets> = { ...w };
        delete copy.content;
        return copy;
      }
    );

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(widgetsWithoutContent));
    } catch {
      // Depolama kotası veya erişim kısıtında uygulamanın çökmesini engelle
    }
  });

  /**
   * Widgetı belirtilen pozisyona ekler
   * @param sourceWidgetId - Eklenecek widget ID'si
   * @param destWidgetId - Hedef widget ID'si (önüne eklenecek)
   */
  insertWidgetAtPosition(sourceWidgetId: number, destWidgetId: number) {
    if (sourceWidgetId === EMPTY_WIDGET_ID) return;

    const widgetToAdd = this.widgetsToAdd().find(
      (w) => w.id === sourceWidgetId
    );
    if (!widgetToAdd) return;

    this.isHydrated = true;
    const newWidgets = this.addedWidgets().filter(
      (w) => w.id !== EMPTY_WIDGET_ID
    );
    const indexOfDestWidget = newWidgets.findIndex(
      (w) => w.id === destWidgetId
    );
    const positionToAdd =
      indexOfDestWidget === -1 ? newWidgets.length : indexOfDestWidget;

    newWidgets.splice(positionToAdd, 0, {
      ...widgetToAdd,
      inputs: widgetToAdd.inputs ? { ...widgetToAdd.inputs } : undefined,
    });
    this.addedWidgets.set(newWidgets);
  }

  /**
   * Widgetın pozisyonunu günceller
   * @param sourceWidgetId - Taşınacak widget ID'si
   * @param targetWidgetId - Hedef widget ID'si
   */
  updateWidgetPosition(sourceWidgetId: number, targetWidgetId: number) {
    if (
      sourceWidgetId === EMPTY_WIDGET_ID ||
      targetWidgetId === EMPTY_WIDGET_ID ||
      sourceWidgetId === targetWidgetId
    ) {
      return;
    }

    const filteredWidgets = this.addedWidgets().filter(
      (w) => w.id !== EMPTY_WIDGET_ID
    );
    const sourceIndex = filteredWidgets.findIndex(
      (w) => w.id === sourceWidgetId
    );
    const targetIndex = filteredWidgets.findIndex(
      (w) => w.id === targetWidgetId
    );

    if (sourceIndex === -1 || targetIndex === -1) return;

    this.isHydrated = true;
    const newWidgets = [...filteredWidgets];
    const [sourceWidget] = newWidgets.splice(sourceIndex, 1);
    newWidgets.splice(targetIndex, 0, sourceWidget);

    this.addedWidgets.set(newWidgets);
  }
}
