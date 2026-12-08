import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { AsyncHttpClient } from '../../core/services/async-http-client';
import {
  AdminHousehold,
  AdminHouseholdDetail,
  AdminHouseholdDetailSchema,
  AdminHouseholdListSchema,
  AdminUser,
  AdminUserListSchema,
  AdminUserSchema,
  LogFilter,
  SupervisionLog,
  SupervisionLogListSchema,
} from './admin.dto';

/**
 * Platform administration (SUP-02 to SUP-04), for the global "Admin"
 * role only (the API answers 403 otherwise, see platformAdminGuard).
 */
@Service()
export class AdminService {
  //
  //   Interfaces
  //

  private readonly httpClient = inject(AsyncHttpClient);

  //
  //   Methods
  //

  // SUP-02 (read-only)
  public getHouseholds(search: string): Observable<AdminHousehold[]> {
    return this.httpClient
      .get<unknown>('/admin/households', search.trim() ? { search: search.trim() } : undefined)
      .pipe(map((response) => AdminHouseholdListSchema.parse(response)));
  }

  public getHousehold(householdId: string): Observable<AdminHouseholdDetail> {
    return this.httpClient
      .get<unknown>(`/admin/households/${householdId}`)
      .pipe(map((response) => AdminHouseholdDetailSchema.parse(response)));
  }

  // SUP-03
  public getUsers(search: string): Observable<AdminUser[]> {
    return this.httpClient
      .get<unknown>('/admin/users', search.trim() ? { search: search.trim() } : undefined)
      .pipe(map((response) => AdminUserListSchema.parse(response)));
  }

  public setSuspension(userId: string, isSuspended: boolean, reason: string | null): Observable<AdminUser> {
    return this.httpClient
      .patch<unknown>({ endpoint: `/admin/users/${userId}/status`, json: { isSuspended, reason } })
      .pipe(map((response) => AdminUserSchema.parse(response)));
  }

  // SUP-04: dates sent as ISO (UTC).
  public getLogs(filter: LogFilter): Observable<SupervisionLog[]> {
    const params: Record<string, string> = { limit: '500' };
    if (filter.from) params['from'] = filter.from.toISOString();
    if (filter.to) params['to'] = filter.to.toISOString();
    if (filter.type) params['type'] = filter.type;
    if (filter.level) params['level'] = filter.level;

    return this.httpClient
      .get<unknown>('/admin/logs', params)
      .pipe(map((response) => SupervisionLogListSchema.parse(response)));
  }
}
