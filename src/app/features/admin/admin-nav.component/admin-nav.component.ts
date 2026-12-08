import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/**
 * Navigation of the platform administration area (SUP-01 to SUP-04).
 */
@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-admin-nav-component',
  styleUrl: './admin-nav.component.css',
  templateUrl: './admin-nav.component.html',
})
export class AdminNavComponent {
  readonly links = [
    { path: '/admin/households', label: 'Foyers', icon: 'pi pi-home' },
    { path: '/admin/users', label: 'Comptes', icon: 'pi pi-users' },
    { path: '/admin/logs', label: 'Journaux', icon: 'pi pi-list-check' },
    { path: '/admin/device-catalog', label: 'Catalogue', icon: 'pi pi-box' },
  ];
}
