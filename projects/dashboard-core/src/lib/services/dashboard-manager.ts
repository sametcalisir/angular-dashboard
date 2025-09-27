import { computed, effect, Injectable, signal } from '@angular/core';
import { Widgets } from '../models/widget-config';
import { WidgetsEmpty } from '../components/widget/widgets-empty/widgets-empty';

@Injectable({
  providedIn: 'root',
})
export class DashboardManager {
  // Tüm mevcut widgetların listesi (katalog)
  widgets = signal<Widgets[]>([]);

  // Kullanıcının dashboard'a eklediği widgetlar
  addedWidgets = signal<Widgets[]>([
    {
      id: 7, // Boş dashboard göstergesi için özel ID
      content: WidgetsEmpty,
      rows: 5,
      columns: 5,
    },
  ]);

  // Kullanıcının ekleyebileceği widgetların listesi (addedWidgets'de olmayanlar)
  widgetsToAdd = computed(() => {
    const addedIds = this.addedWidgets().map((w) => w.id);
    return this.widgets().filter((w) => !addedIds.includes(w.id));
  });

  constructor() {
    this.fetchWidgets(); // Kayıtlı widgetları yükle
  }

  /**
   * Yeni widgetı sisteme kaydeder
   * @param widget - Eklenecek widget (id opsiyonel)
   */
  registerWidget(widget: Omit<Widgets, 'id'> & { id?: number }): void {
    const newId = this.generateUniqueId(); // Otomatik ID üret (veya kullanıcı kendi ID'sini versin)
    const newWidget: Widgets = {
      ...widget,
      id: widget.id || newId, // Kullanıcı ID vermişse onu kullan, yoksa üretilen ID
    };

    this.widgets.update((current) => [...current, newWidget]);
  }

  /**
   * Dashboard'a widget ekler
   * @param w - Eklenecek widget
   */
  addWidget(w: Widgets) {
    const currentWidgets = this.addedWidgets();
    // Eğer sadece id:7 varsa, onu koru ve yeni widget'ı ekle
    if (currentWidgets.length === 1 && currentWidgets[0].id === 7) {
      this.addedWidgets.set([{ ...w }]); // id:7'yi sil, yeni widget'ı ekle
    } else {
      // Diğer durumlarda id:7'yi sil ve yeni widget'ı ekle
      const newWidgets = currentWidgets.filter((widget) => widget.id !== 7);
      this.addedWidgets.set([...newWidgets, { ...w }]);
    }
  }

  /**
   * Widgetı günceller
   * @param id - Güncellenecek widget ID'si
   * @param widget - Yeni widget değerleri
   */
  updateWidget(id: number, widget: Partial<Widgets>) {
    const index = this.addedWidgets().findIndex((w) => w.id === id);
    if (index !== -1) {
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
    const index = this.addedWidgets().findIndex((w) => w.id === id);
    if (index === this.addedWidgets().length - 1) {
      return;
    }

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
    const index = this.addedWidgets().findIndex((w) => w.id === id);
    if (index === 0) {
      return;
    }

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
    const newWidgets = this.addedWidgets().filter((w) => w.id !== id);

    // Eğer hiç widget kalmadıysa, "Empty" widget'ını ekle
    if (newWidgets.length === 0) {
      this.addedWidgets.set([
        {
          id: 7,
          content: WidgetsEmpty,
          rows: 5,
          columns: 5,
        },
      ]);
    } else {
      this.addedWidgets.set(newWidgets);
    }
  }

  // Yardımcı metodlar --------------------------------------------------------

  // Benzersiz ID üretir (ID çakışmasını önler)
  private generateUniqueId(): number {
    const existingIds = this.widgets().map((w) => w.id);
    return Math.max(...existingIds, 0) + 1;
  }

  /** Kayıtlı widgetları localStorage'dan yükler */
  fetchWidgets() {
    const widgetsAsString = localStorage.getItem('dashboardWidgets');

    if (widgetsAsString) {
      const widgets = JSON.parse(widgetsAsString) as Widgets[];
      widgets.forEach((widget) => {
        if (widget.id === 7) {
          widget.content = WidgetsEmpty;
        } else {
          const catalogWidget = this.widgets().find((w) => w.id === widget.id);
          if (catalogWidget) {
            widget.content = catalogWidget.content;
          }
        }
      });
      this.addedWidgets.set(widgets);
    } else {
      this.addedWidgets.set([
        {
          id: 7,
          content: WidgetsEmpty,
          rows: 5,
          columns: 5,
        },
      ]);
    }
  }

  /** Widget değişikliklerini localStorage'a kaydeder */
  saveWidgets = effect(() => {
    const widgetsWithoutContent: Partial<Widgets>[] = this.addedWidgets().map(
      (w) => ({ ...w })
    );
    widgetsWithoutContent.forEach((w) => {
      delete w.content;
    });

    localStorage.setItem(
      'dashboardWidgets',
      JSON.stringify(widgetsWithoutContent)
    );
  });

  /**
   * Widgetı belirtilen pozisyona ekler
   * @param sourceWidgetId - Eklenecek widget ID'si
   * @param destWidgetId - Hedef widget ID'si (önüne eklenecek)
   */
  insertWidgetAtPosition(sourceWidgetId: number, destWidgetId: number) {
    const widgetToAdd = this.widgetsToAdd().find(
      (w) => w.id === sourceWidgetId
    );
    if (!widgetToAdd) return;

    const indexOfDestWidget = this.addedWidgets().findIndex(
      (w) => w.id === destWidgetId
    );
    const positionToAdd =
      indexOfDestWidget === -1 ? this.addedWidgets().length : indexOfDestWidget;

    const newWidgets = this.addedWidgets().filter((w) => w.id !== 7);
    newWidgets.splice(positionToAdd, 0, widgetToAdd);
    this.addedWidgets.set(newWidgets);
  }

  /**
   * Widgetın pozisyonunu günceller
   * @param sourceWidgetId - Taşınacak widget ID'si
   * @param targetWidgetId - Hedef widget ID'si
   */
  updateWidgetPosition(sourceWidgetId: number, targetWidgetId: number) {
    if (sourceWidgetId === 7 || targetWidgetId === 7) return;

    const sourceIndex = this.addedWidgets().findIndex(
      (w) => w.id === sourceWidgetId
    );
    if (sourceIndex === -1) return;

    const filteredWidgets = this.addedWidgets().filter((w) => w.id !== 7);
    const sourceWidget = filteredWidgets.find((w) => w.id === sourceWidgetId);

    if (!sourceWidget) return;

    const targetIndex = filteredWidgets.findIndex(
      (w) => w.id === targetWidgetId
    );
    if (targetIndex === -1) return;

    const newWidgets = [...filteredWidgets];
    newWidgets.splice(sourceIndex, 1);
    newWidgets.splice(targetIndex, 0, sourceWidget);

    this.addedWidgets.set(newWidgets);
  }
}
