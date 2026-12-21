import { useSyncExternalStore } from 'react';
import { storageService } from '../services/storageService';

// Returns 'idle', 'saving', 'saved', or 'error'
export function useSyncStatus() {
  return useSyncExternalStore(storageService.subscribe, storageService.getStatus);
}