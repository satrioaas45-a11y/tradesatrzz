import { useSettingsStore } from '@/store/settingsStore';

export const formatMoney = (value) => {
  const { currency } = useSettingsStore.getState();
  // "+ 0" mencegah tampilan -$0.00
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value + 0);
};
export const formatPercent = (value) => `${value.toFixed(1)}%`;
export const formatRatio = (value) => (value === null ? '—' : value.toFixed(2));