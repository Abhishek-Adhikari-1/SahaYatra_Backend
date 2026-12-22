export const DEVICE_PROTOCOLS = ['gps-text'] as const;
export type DeviceProtocol = (typeof DEVICE_PROTOCOLS)[number];
export const ONLINE_WINDOW_MS = 120_000;
