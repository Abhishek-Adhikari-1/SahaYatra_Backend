export const BUS_STATUSES = ['active', 'maintenance', 'retired'] as const;
export type BusStatus = (typeof BUS_STATUSES)[number];
