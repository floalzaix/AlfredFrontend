import { Component } from '@angular/core';
import { AdminHouseholdsComponent } from '../../../features/admin/admin-households.component/admin-households.component';

// Platform administration page (platformAdminGuard).
@Component({
  imports: [AdminHouseholdsComponent],
  selector: 'app-admin-households-page',
  template: '<app-admin-households-component />',
})
export class AdminHouseholdsPage {}
