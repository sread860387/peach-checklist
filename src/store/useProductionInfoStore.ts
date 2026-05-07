/**
 * Production Info Store
 * Zustand store for managing production metadata
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ProductionInfo } from '../types/productionInfo.types';

interface ProductionInfoState {
  productionInfo: ProductionInfo | null;

  // Actions
  updateProductionInfo: (info: ProductionInfo) => void;
  clearProductionInfo: () => void;
}

// Helper to revive Date objects from localStorage
const reviveDates = (key: string, value: any) => {
  const dateFields = ['wrapDate', 'createdAt', 'lastUpdated'];
  if (dateFields.includes(key) && typeof value === 'string') {
    return new Date(value);
  }
  return value;
};

export const useProductionInfoStore = create<ProductionInfoState>()(
  persist(
    (set) => ({
      productionInfo: null,

      updateProductionInfo: (info) => {
        set({
          productionInfo: {
            ...info,
            lastUpdated: new Date()
          }
        });
      },

      clearProductionInfo: () => {
        set({ productionInfo: null });
      }
    }),
    {
      name: 'peach-production-info-storage',
      version: 2, // Bumped to clear old test data
      storage: createJSONStorage(() => localStorage, {
        reviver: reviveDates
      })
    }
  )
);
