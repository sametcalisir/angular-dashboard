import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';

// Material UI
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavContent, MatSidenavModule } from '@angular/material/sidenav';

// Library
import { Toolbar } from '../../../dashboard-core/src/lib/components/toolbar/toolbar';
import { Sidenav } from '../../../dashboard-core/src/lib/components/sidenav/sidenav';
import { Dashboard } from '../../../dashboard-core/src/lib/components/dashboard/dashboard';

@NgModule({
  declarations: [App],
  imports: [
    BrowserModule,
    AppRoutingModule,
    CommonModule,
    MatToolbarModule,
    MatSidenavContent,
    MatSidenavModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    Toolbar,
    Sidenav,
    Dashboard,
  ],
  providers: [provideBrowserGlobalErrorListeners()],
  bootstrap: [App],
})
export class AppModule {}
