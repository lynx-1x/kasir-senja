"use client";

import { useSyncExternalStore } from "react";
import { readTransactions, TRANSACTIONS_EVENT } from "./transactions";
import type { Transaction } from "./types";

const emptyTransactions: Transaction[] = [];
let cachedTransactions: Transaction[] | null = null;

function getSnapshot(): Transaction[] {
  if (cachedTransactions === null) {
    cachedTransactions = readTransactions();
  }

  return cachedTransactions;
}

function getServerSnapshot(): Transaction[] {
  return emptyTransactions;
}

function subscribe(onChange: () => void) {
  function refresh() {
    cachedTransactions = null;
    onChange();
  }

  window.addEventListener(TRANSACTIONS_EVENT, refresh);
  window.addEventListener("storage", refresh);

  return () => {
    window.removeEventListener(TRANSACTIONS_EVENT, refresh);
    window.removeEventListener("storage", refresh);
  };
}

export function useTransactions(): Transaction[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const noopSubscribe = () => () => {};

export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
