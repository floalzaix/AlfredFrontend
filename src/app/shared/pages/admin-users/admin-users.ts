import { Component } from '@angular/core';
import { AdminUsersComponent } from '../../../features/admin/admin-users.component/admin-users.component';

// Platform administration page (platformAdminGuard).
@Component({
  imports: [AdminUsersComponent],
  selector: 'app-admin-users-page',
  template: '<app-admin-users-component />',
})
export class AdminUsersPage {}
