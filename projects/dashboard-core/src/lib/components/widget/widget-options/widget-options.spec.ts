import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MatButtonToggle } from '@angular/material/button-toggle';
import { WidgetOptions } from './widget-options';
import { DashboardManager } from '../../../services/dashboard-manager';
import { EMPTY_WIDGET_ID, Widgets } from '../../../models/widget-config';

@Component({
  selector: 'lib-test-opt-content',
  template: '',
})
class OptContent {}

@Component({
  selector: 'lib-test-widget-options-host',
  imports: [WidgetOptions],
  template: `
    <lib-widget-options
      [data]="widget"
      [(showOptions)]="showOptions"
    ></lib-widget-options>
  `,
})
class TestWidgetOptionsHost {
  widget: Widgets = {
    id: 1,
    label: 'W1',
    content: OptContent,
    columns: 6,
    rows: 2,
  };
  showOptions = true;
}

describe('WidgetOptions (Faz 4)', () => {
  let fixture: ComponentFixture<TestWidgetOptionsHost>;
  let host: TestWidgetOptionsHost;
  let dashboardManager: DashboardManager;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [TestWidgetOptionsHost],
    }).compileComponents();

    dashboardManager = TestBed.inject(DashboardManager);
    dashboardManager.registerWidget({
      id: 1,
      label: 'W1',
      content: OptContent,
      columns: 6,
      rows: 2,
    });
    dashboardManager.registerWidget({
      id: 2,
      label: 'W2',
      content: OptContent,
      columns: 6,
      rows: 2,
    });
    dashboardManager.fetchWidgets();
    dashboardManager.addWidget(dashboardManager.widgets()[0]);
    dashboardManager.addWidget(dashboardManager.widgets()[1]);

    fixture = TestBed.createComponent(TestWidgetOptionsHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should render width presets (3, 6, 9, 12) and height presets (1, 2, 3, 4) and update model on selection', () => {
    const toggleDes = fixture.debugElement.queryAll(
      By.directive(MatButtonToggle)
    );
    const toggles = toggleDes.map(
      (de) => (de.componentInstance as MatButtonToggle).value as number
    );

    expect(toggles).toEqual([3, 6, 9, 12, 1, 2, 3, 4]);

    // Select width = 9 (index 2) and height = 3 (index 6)
    (
      toggleDes[2].nativeElement.querySelector('button') as HTMLButtonElement
    ).click();
    (
      toggleDes[6].nativeElement.querySelector('button') as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(dashboardManager.addedWidgets()[0].columns).toBe(9);
    expect(dashboardManager.addedWidgets()[0].rows).toBe(3);
  });

  it('should move widget right/left and remove widget via buttons', () => {
    const moveForwardBtn = fixture.nativeElement.querySelector(
      '.move-forward-button'
    ) as HTMLButtonElement;
    moveForwardBtn.click();
    expect(dashboardManager.addedWidgets().map((w) => w.id)).toEqual([2, 1]);

    const moveBackwardBtn = fixture.nativeElement.querySelector(
      '.move-backward-button'
    ) as HTMLButtonElement;
    moveBackwardBtn.click();
    expect(dashboardManager.addedWidgets().map((w) => w.id)).toEqual([1, 2]);

    const removeBtn = fixture.nativeElement.querySelector(
      '.remove-widget-button'
    ) as HTMLButtonElement;
    removeBtn.click();
    expect(dashboardManager.addedWidgets().map((w) => w.id)).toEqual([2]);

    dashboardManager.removeWidget(2);
    expect(dashboardManager.addedWidgets()[0].id).toBe(EMPTY_WIDGET_ID);
  });

  it('should close options when close button is clicked', () => {
    const closeBtn = fixture.nativeElement.querySelector(
      '.close-button'
    ) as HTMLButtonElement;
    closeBtn.click();
    expect(host.showOptions).toBeFalse();
  });
});
