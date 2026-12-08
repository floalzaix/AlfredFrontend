import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { AsyncHttpClient } from '../../core/services/async-http-client';
import {
  CompatibleDevice,
  CompatibleDeviceListSchema,
  ConnectDeviceRequest,
  ConnectDeviceRequestSchema,
  Device,
  DeviceCommand,
  DeviceCommandSchema,
  DeviceListSchema,
  DeviceSchema,
  ManagedCatalogEntry,
  ManagedCatalogEntrySchema,
  ManagedCatalogListSchema,
  SaveCatalogEntry,
  SaveCatalogEntrySchema,
  SensorHistory,
  SensorHistorySchema,
  SensorPeriod,
  UpdateDeviceRequest,
  UpdateDeviceRequestSchema,
} from './device.dto';

/**
 * Devices of a household (APP-01 to APP-06, PIE-03/04/06, CTL-01 to CTL-04).
 *
 * Every member lists and controls the devices; only a household
 * admin can connect, edit or remove one (the API answers 403 otherwise).
 * Status and values come from the protocol layer: the UI does not
 * know whether a device is simulated (APP-04).
 */
@Service()
export class DevicesService {
  public getSensorHistory(householdId: string, deviceId: string, period: SensorPeriod): Observable<SensorHistory> {
    return this.httpClient.get<unknown>(
      `${DevicesService.devicesEndpoint(householdId)}/${deviceId}/readings`, { period },
    ).pipe(map((response) => SensorHistorySchema.parse(response)));
  }

  //
  //   Interfaces
  //

  private readonly httpClient = inject(AsyncHttpClient);

  //
  //   Methods
  //

  // SUP-01: every endpoint is restricted to platform administrators.
  public getManagedCatalog(): Observable<ManagedCatalogEntry[]> {
    return this.httpClient
      .get<unknown>('/admin/device-catalog')
      .pipe(map((response) => ManagedCatalogListSchema.parse(response)));
  }

  public saveCatalogEntry(
    id: string | null,
    request: SaveCatalogEntry,
  ): Observable<ManagedCatalogEntry> {
    const payload = SaveCatalogEntrySchema.parse(request);
    const endpoint = id ? `/admin/device-catalog/${id}` : '/admin/device-catalog';
    const response = id
      ? this.httpClient.put<unknown>({ endpoint, json: payload })
      : this.httpClient.post<unknown>({ endpoint, json: payload });
    return response.pipe(map((value) => ManagedCatalogEntrySchema.parse(value)));
  }

  public setCatalogEntryStatus(id: string, isActive: boolean): Observable<ManagedCatalogEntry> {
    return this.httpClient
      .patch<unknown>({
        endpoint: `/admin/device-catalog/${id}`,
        json: { isActive },
      })
      .pipe(map((response) => ManagedCatalogEntrySchema.parse(response)));
  }

  // APP-01
  public getCatalog(): Observable<CompatibleDevice[]> {
    return this.httpClient
      .get<unknown>('/devices/catalog')
      .pipe(map((response) => CompatibleDeviceListSchema.parse(response)));
  }

  // APP-03
  public getDevices(householdId: string): Observable<Device[]> {
    return this.httpClient
      .get<unknown>(DevicesService.devicesEndpoint(householdId))
      .pipe(map((response) => DeviceListSchema.parse(response)));
  }

  // CTL-04: current state of one device.
  public getDevice(householdId: string, deviceId: string): Observable<Device> {
    return this.httpClient
      .get<unknown>(`${DevicesService.devicesEndpoint(householdId)}/${deviceId}`)
      .pipe(map((response) => DeviceSchema.parse(response)));
  }

  // CTL-01 to CTL-03: returns the device with its new state.
  // 409 when the device is offline, 400 when it cannot do that.
  public sendCommand(householdId: string, deviceId: string, command: DeviceCommand): Observable<Device> {
    const payload = DeviceCommandSchema.parse(command);
    return this.httpClient
      .post<unknown>({
        endpoint: `${DevicesService.devicesEndpoint(householdId)}/${deviceId}/commands`,
        json: payload,
      })
      .pipe(map((response) => DeviceSchema.parse(response)));
  }

  // APP-02
  public connectDevice(householdId: string, request: ConnectDeviceRequest): Observable<Device> {
    const payload = ConnectDeviceRequestSchema.parse(request);
    return this.httpClient
      .post<unknown>({ endpoint: DevicesService.devicesEndpoint(householdId), json: payload })
      .pipe(map((response) => DeviceSchema.parse(response)));
  }

  // APP-05
  public updateDevice(
    householdId: string,
    deviceId: string,
    request: UpdateDeviceRequest,
  ): Observable<Device> {
    const payload = UpdateDeviceRequestSchema.parse(request);
    return this.httpClient
      .put<unknown>({
        endpoint: `${DevicesService.devicesEndpoint(householdId)}/${deviceId}`,
        json: payload,
      })
      .pipe(map((response) => DeviceSchema.parse(response)));
  }

  // PIE-03 / PIE-06: null roomId takes the device out of its room.
  public moveDevice(
    householdId: string,
    deviceId: string,
    roomId: string | null,
  ): Observable<Device> {
    return this.httpClient
      .put<unknown>({
        endpoint: `${DevicesService.devicesEndpoint(householdId)}/${deviceId}/room`,
        json: { roomId },
      })
      .pipe(map((response) => DeviceSchema.parse(response)));
  }

  // APP-06
  public deleteDevice(householdId: string, deviceId: string): Observable<void> {
    return this.httpClient.delete<void>(
      `${DevicesService.devicesEndpoint(householdId)}/${deviceId}`,
    );
  }

  //
  //   Static functions
  //

  private static devicesEndpoint(householdId: string): string {
    return `/households/${householdId}/devices`;
  }
}
