import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardCore } from './dashboard-core';

describe('DashboardCore', () => {
  let component: DashboardCore;
  let fixture: ComponentFixture<DashboardCore>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DashboardCore]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardCore);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
