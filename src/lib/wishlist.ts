"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { Property } from "@/types";

const STORAGE_KEY = "roofin_saved_properties";
const DATA_KEY = "roofin_saved_properties_data";
const EVENT_NAME = "roofin_wishlist_change";

export function getSavedPropertyIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getSavedPropertiesData(): Record<string, Property> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(DATA_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function toggleSavedProperty(
  id: string | number,
  propertyData?: Property
): boolean {
  if (typeof window === "undefined") return false;
  try {
    const strId = String(id);
    const current = getSavedPropertyIds();
    let updated: string[];
    let isNowSaved = false;

    const dataMap = getSavedPropertiesData();

    if (current.includes(strId)) {
      updated = current.filter((item) => item !== strId);
      isNowSaved = false;
      delete dataMap[strId];
    } else {
      updated = [...current, strId];
      isNowSaved = true;
      if (propertyData) {
        dataMap[strId] = {
          ...propertyData,
          id: strId,
        };
      }
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    localStorage.setItem(DATA_KEY, JSON.stringify(dataMap));
    window.dispatchEvent(new Event(EVENT_NAME));

    return isNowSaved;
  } catch {
    return false;
  }
}

export function clearAllWishlist(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(DATA_KEY);
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // ignore
  }
}

function subscribeWishlistStore(callback: () => void) {
  window.addEventListener(EVENT_NAME, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT_NAME, callback);
    window.removeEventListener("storage", callback);
  };
}

function getWishlistSnapshot(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

export function useWishlist() {
  const snapshot = useSyncExternalStore(subscribeWishlistStore, getWishlistSnapshot, () => "[]");

  const savedIds = useMemo(() => {
    void snapshot;
    return getSavedPropertyIds();
  }, [snapshot]);

  const toggle = useCallback(
    (id: string | number, propertyData?: Property) => {
      return toggleSavedProperty(id, propertyData);
    },
    []
  );

  const clearAll = useCallback(() => {
    clearAllWishlist();
  }, []);

  const isSaved = useCallback(
    (id: string | number) => {
      return savedIds.includes(String(id));
    },
    [savedIds]
  );

  return {
    savedIds,
    count: savedIds.length,
    toggle,
    clearAll,
    isSaved,
  };
}

