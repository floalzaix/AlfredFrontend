import { Component } from '@angular/core';
import { AdminLogsComponent } from '../../../features/admin/admin-logs.component/admin-logs.component';

// Platform administration page (platformAdminGuard).
@Component({
  imports: [AdminLogsComponent],
  selector: 'app-admin-logs-page',
  template: '<app-admin-logs-component />',
})
export class AdminLogsPage {}
