/// <reference types="web-bluetooth" />
/**
 * Bluetooth Printer Manager (Web Bluetooth)
 *
 * Caveats:
 * - Browsers don't expose MAC addresses; we persist device.id and name instead.
 * - Web Bluetooth supports BLE, not classic SPP. Many POS printers are classic only.
 * - Auto-reconnect is best-effort and depends on browser support (getDevices()).
 */

import logger from '@/components/utils/logger';

export type PrinterProfileKey = 'nus' | 'hm10' | 'custom';

export interface PrinterProfile {
  key: PrinterProfileKey;
  name: string;
  serviceUUID: BluetoothServiceUUID;
  writeCharacteristicUUID: BluetoothCharacteristicUUID;
  writeWithoutResponse?: boolean;
}

export const PRINTER_PROFILES: Record<PrinterProfileKey, PrinterProfile> = {
  nus: {
    key: 'nus',
    name: 'Nordic UART Service',
    serviceUUID: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
    writeCharacteristicUUID: '6e400002-b5a3-f393-e0a9-e50e24dcca9e',
    writeWithoutResponse: true,
  },
  hm10: {
    key: 'hm10',
    name: 'HM-10 UART',
    serviceUUID: 0xffe0,
    writeCharacteristicUUID: 0xffe1,
    writeWithoutResponse: true,
  },
  custom: {
    key: 'custom',
    name: 'Custom BLE Service',
    serviceUUID: 0xffff,
    writeCharacteristicUUID: 0xfffe,
    writeWithoutResponse: true,
  },
};

export interface SavedPrinter {
  id: string; // Browser identifier (not MAC)
  name?: string;
  profileKey: PrinterProfileKey;
  customProfile?: Partial<PrinterProfile>;
  lastConnectedAt?: number;
}

const STORAGE_KEY = 'bluetooth_printers_v1';

function supportsWebBluetooth(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.bluetooth;
}

class BluetoothPrinterManager {
  private device: BluetoothDevice | null = null;
  private server: BluetoothRemoteGATTServer | null = null;
  private characteristic: BluetoothRemoteGATTCharacteristic | null = null;
  private activeProfile: PrinterProfile | null = null;

  get supported() {
    return supportsWebBluetooth();
  }

  get isConnected() {
    return !!this.server && this.server.connected;
  }

  get currentDevice() {
    return this.device;
  }

  getSavedPrinters(): SavedPrinter[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? (arr as SavedPrinter[]) : [];
    } catch (e) {
      logger.error('Failed to parse saved printers', 'Bluetooth', e as any);
      return [];
    }
  }

  savePrinter(sp: SavedPrinter) {
    const list = this.getSavedPrinters();
    const idx = list.findIndex((p) => p.id === sp.id);
    if (idx >= 0) list[idx] = { ...list[idx], ...sp };
    else list.push(sp);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  removePrinter(id: string) {
    const list = this.getSavedPrinters().filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  async requestAndRememberPrinter(profileKey: PrinterProfileKey = 'nus'): Promise<SavedPrinter | null> {
    if (!this.supported) throw new Error('Web Bluetooth not supported in this browser');

    const optionalServices: BluetoothServiceUUID[] = [
      PRINTER_PROFILES.nus.serviceUUID,
      PRINTER_PROFILES.hm10.serviceUUID,
    ];
    const namePrefixes = ['MPT', 'RPP', 'POS', 'Printer', 'Thermal', 'BT', 'ESC', 'STAR', 'EPSON'];

    let device: BluetoothDevice | null = null;
    try {
      device = await navigator.bluetooth.requestDevice({
        filters: namePrefixes.map((p) => ({ namePrefix: p })),
        optionalServices,
      });
    } catch (err) {
      logger.warn('Bluetooth device request cancelled or failed', 'Bluetooth', err as any);
      return null;
    }
    if (!device) return null;

    const orderedProfiles: PrinterProfile[] = [PRINTER_PROFILES[profileKey], PRINTER_PROFILES.nus, PRINTER_PROFILES.hm10];
    for (const profile of orderedProfiles) {
      try {
        await this.connectInternal(device, profile);
        const saved: SavedPrinter = {
          id: device.id,
          name: device.name || 'Unknown',
          profileKey: profile.key,
          lastConnectedAt: Date.now(),
        };
        this.savePrinter(saved);
        return saved;
      } catch (e) {
        logger.warn(`Connect failed for profile ${profile.name}`, 'Bluetooth', e as any);
      }
    }
    throw new Error('Failed to connect with known BLE printer profiles');
  }

  async autoConnectFirstSaved(): Promise<BluetoothDevice | null> {
    if (!this.supported) return null;
    const saved = this.getSavedPrinters();
    if (!saved.length) return null;
    let granted: BluetoothDevice[] = [];
    try {
      // Some browsers expose navigator.bluetooth.getDevices()
      const anyNav: any = navigator as any;
      if (anyNav?.bluetooth?.getDevices) {
        granted = await anyNav.bluetooth.getDevices();
      }
    } catch (e) {
      logger.warn('navigator.bluetooth.getDevices not available', 'Bluetooth');
      return null;
    }
    for (const sp of saved) {
      const dev = granted.find((d) => d.id === sp.id);
      if (!dev) continue;
      const profile = PRINTER_PROFILES[sp.profileKey] ?? PRINTER_PROFILES.nus;
      try {
        await this.connectInternal(dev, profile);
        return dev;
      } catch (e) {
        logger.warn('Auto connect failed', 'Bluetooth', e as any);
      }
    }
    return null;
  }

  async connectSavedById(id: string): Promise<void> {
    if (!this.supported) throw new Error('Web Bluetooth not supported');
    const saved = this.getSavedPrinters().find((p) => p.id === id);
    if (!saved) throw new Error('Printer not found');
  const anyNav: any = navigator as any;
  const granted: BluetoothDevice[] = anyNav?.bluetooth?.getDevices ? await anyNav.bluetooth.getDevices() : [];
    const dev = granted.find((d) => d.id === saved.id);
    if (!dev) throw new Error('Device not granted. Use Scan to re-pair.');
    const profile = PRINTER_PROFILES[saved.profileKey] ?? PRINTER_PROFILES.nus;
    await this.connectInternal(dev, profile);
  }

  async disconnect() {
    try {
      if (this.server?.connected) this.server.disconnect();
    } catch {}
    this.server = null;
    this.device = null;
    this.characteristic = null;
    this.activeProfile = null;
  }

  async write(bytes: Uint8Array): Promise<void> {
    if (!this.characteristic) throw new Error('Printer not connected');
    const char: any = this.characteristic as any;
    if (this.activeProfile?.writeWithoutResponse && typeof char.writeValueWithoutResponse === 'function') {
      await char.writeValueWithoutResponse(bytes);
    } else {
      // writeValue expects BufferSource; clone to ArrayBuffer
      const ab = bytes.slice().buffer as ArrayBuffer;
      await this.characteristic.writeValue(ab);
    }
  }

  async printText(text: string, encoding: 'ascii' | 'utf8' = 'ascii'): Promise<void> {
    const encoder = new TextEncoder();
    let bytes = encoding === 'utf8' ? encoder.encode(text) : this.toAscii(text);
    const chunkSize = 180;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.slice(i, i + chunkSize);
      await this.write(slice);
      await new Promise((r) => setTimeout(r, 10));
    }
  }

  private toAscii(text: string): Uint8Array {
    const arr: number[] = [];
    for (const ch of text) {
      const code = ch.charCodeAt(0);
      arr.push(code < 128 ? code : 63);
    }
    return new Uint8Array(arr);
  }

  private async connectInternal(device: BluetoothDevice, profile: PrinterProfile) {
    this.device = device;
    this.activeProfile = profile;
    device.addEventListener('gattserverdisconnected', () => {
      logger.warn('Bluetooth printer disconnected', 'Bluetooth');
      this.tryReconnect().catch(() => {});
    });
    this.server = await device.gatt!.connect();
    const service = await this.server.getPrimaryService(profile.serviceUUID);
    this.characteristic = await service.getCharacteristic(profile.writeCharacteristicUUID);
    logger.info('Bluetooth printer connected', 'Bluetooth', { device: device.name, profile: profile.name });
  }

  private async tryReconnect() {
    if (!this.device || !this.activeProfile) return;
    try {
      this.server = await this.device.gatt!.connect();
      const service = await this.server.getPrimaryService(this.activeProfile.serviceUUID);
      this.characteristic = await service.getCharacteristic(this.activeProfile.writeCharacteristicUUID);
      logger.info('Bluetooth printer reconnected', 'Bluetooth');
    } catch (e) {
      logger.warn('Reconnection attempt failed', 'Bluetooth', e as any);
    }
  }
}

export const bluetoothPrinter = new BluetoothPrinterManager();
export default bluetoothPrinter;
