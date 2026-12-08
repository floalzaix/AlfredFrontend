import { Component } from '@angular/core';
import { DeviceCatalogComponent } from '../../../features/devices/device-catalog.component/device-catalog.component';

@Component({
  selector: 'app-device-catalog-page',
  imports: [DeviceCatalogComponent],
  template: '<app-device-catalog-component />',
})
export class DeviceCatalogPage {}
