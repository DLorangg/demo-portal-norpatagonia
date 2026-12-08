"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  BASE_CONSULTAS_MES,
  BASE_RAMO_DEMANDA,
  INITIAL_CONSULTAS,
  INITIAL_PRODUCTORES,
  ORGANIZACIONES,
} from "@/data/mockData";
import {
  ConsultaCotizacion,
  Productor,
  Ramo,
  RAMOS_OFICIALES,
} from "@/types/portal";

const STORAGE_KEYS = {
  productores: "portal_pas_v1_productores",
  consultas: "portal_pas_v1_consultas",
  ramoDemanda: "portal_pas_v1_ramo_demanda",
} as const;

interface PortalState {
  productores: Productor[];
  consultas: ConsultaCotizacion[];
  ramoDemanda: Record<Ramo, number>;
  resetCounter: number;
}

const SERVER_SNAPSHOT: PortalState = {
  productores: INITIAL_PRODUCTORES,
  consultas: INITIAL_CONSULTAS,
  ramoDemanda: BASE_RAMO_DEMANDA,
  resetCounter: 0,
};

let clientSnapshot: PortalState | null = null;
const listeners = new Set<() => void>();
let storageListenerAttached = false;

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/storage restrictions
  }
}

function readStateFromStorage(resetCounter: number): PortalState {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }

  const storedProd = safeParseJson<Productor[] | null>(
    window.localStorage.getItem(STORAGE_KEYS.productores),
    null
  );
  const storedCons = safeParseJson<ConsultaCotizacion[] | null>(
    window.localStorage.getItem(STORAGE_KEYS.consultas),
    null
  );
  const storedDemanda = safeParseJson<Record<Ramo, number> | null>(
    window.localStorage.getItem(STORAGE_KEYS.ramoDemanda),
    null
  );

  const seedById = new Map(INITIAL_PRODUCTORES.map((p) => [p.id, p]));
  const productores =
    Array.isArray(storedProd) && storedProd.length > 0
      ? storedProd.map((p) => {
          const seed = seedById.get(p.id);
          return seed ? { ...seed, ...p } : p;
        })
      : INITIAL_PRODUCTORES;
  if (!Array.isArray(storedProd) || storedProd.length === 0) {
    saveToStorage(STORAGE_KEYS.productores, INITIAL_PRODUCTORES);
  }

  const consultas = Array.isArray(storedCons) ? storedCons : INITIAL_CONSULTAS;
  if (!Array.isArray(storedCons)) {
    saveToStorage(STORAGE_KEYS.consultas, INITIAL_CONSULTAS);
  }

  const ramoDemanda =
    storedDemanda && typeof storedDemanda === "object"
      ? { ...BASE_RAMO_DEMANDA, ...storedDemanda }
      : BASE_RAMO_DEMANDA;
  if (!storedDemanda || typeof storedDemanda !== "object") {
    saveToStorage(STORAGE_KEYS.ramoDemanda, BASE_RAMO_DEMANDA);
  }

  return {
    productores,
    consultas,
    ramoDemanda,
    resetCounter,
  };
}

function getClientSnapshot(): PortalState {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }
  if (!clientSnapshot) {
    clientSnapshot = readStateFromStorage(0);
  }
  return clientSnapshot;
}

function getServerSnapshot(): PortalState {
  return SERVER_SNAPSHOT;
}

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function updateClientState(updater: (prev: PortalState) => PortalState) {
  const current = getClientSnapshot();
  const next = updater(current);
  clientSnapshot = next;
  saveToStorage(STORAGE_KEYS.productores, next.productores);
  saveToStorage(STORAGE_KEYS.consultas, next.consultas);
  saveToStorage(STORAGE_KEYS.ramoDemanda, next.ramoDemanda);
  emitChange();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window !== "undefined" && !storageListenerAttached) {
    storageListenerAttached = true;
    window.addEventListener("storage", (event: StorageEvent) => {
      if (
        event.key === STORAGE_KEYS.productores ||
        event.key === STORAGE_KEYS.consultas ||
        event.key === STORAGE_KEYS.ramoDemanda ||
        event.key === null
      ) {
        const prevCounter = clientSnapshot?.resetCounter ?? 0;
        clientSnapshot = readStateFromStorage(prevCounter + 1);
        emitChange();
      }
    });
  }

  return () => {
    listeners.delete(listener);
  };
}

interface NewConsultaInput {
  orgId: string;
  productorId: string;
  productorNombre: string;
  ramo: Ramo;
  tipoCliente: ConsultaCotizacion["tipoCliente"];
  comentario: string;
  origen: ConsultaCotizacion["origen"];
}

interface PortalContextValue {
  productores: Productor[];
  consultas: ConsultaCotizacion[];
  ramoDemanda: Record<Ramo, number>;
  resetCounter: number;
  toggleProductorActivo: (id: string) => void;
  updateProductor: (id: string, patch: Partial<Productor>) => void;
  registrarVisita: (productorId: string) => void;
  registrarConsulta: (data: NewConsultaInput) => ConsultaCotizacion;
  importarPadronSimulado: () => {
    actualizados: number;
    validados: number;
  };
  resetDemoData: () => void;
  getActiveSimulatedCount: (orgId: string) => number;
  getTotalConsultasMes: (orgId: string) => number;
  getTopRamos: (limit?: number) => Array<{ ramo: Ramo; count: number }>;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const toggleProductorActivo = useCallback((id: string) => {
    updateClientState((prev) => ({
      ...prev,
      productores: prev.productores.map((p) =>
        p.id === id ? { ...p, activo: !p.activo } : p
      ),
    }));
  }, []);

  const updateProductor = useCallback(
    (id: string, patch: Partial<Productor>) => {
      updateClientState((prev) => ({
        ...prev,
        productores: prev.productores.map((p) =>
          p.id === id ? { ...p, ...patch } : p
        ),
      }));
    },
    []
  );

  const registrarVisita = useCallback((productorId: string) => {
    updateClientState((prev) => ({
      ...prev,
      productores: prev.productores.map((p) =>
        p.id === productorId ? { ...p, visitasMes: p.visitasMes + 1 } : p
      ),
    }));
  }, []);

  const registrarConsulta = useCallback(
    (data: NewConsultaInput): ConsultaCotizacion => {
      const nueva: ConsultaCotizacion = {
        ...data,
        id: `cons-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };

      updateClientState((prev) => ({
        ...prev,
        consultas: [nueva, ...prev.consultas],
        productores: prev.productores.map((p) =>
          p.id === data.productorId
            ? { ...p, consultasMes: p.consultasMes + 1 }
            : p
        ),
        ramoDemanda: {
          ...prev.ramoDemanda,
          [data.ramo]: (prev.ramoDemanda[data.ramo] ?? 0) + 1,
        },
      }));

      return nueva;
    },
    []
  );

  const importarPadronSimulado = useCallback(() => {
    const current = getClientSnapshot();
    const pausedCount = current.productores.filter((p) => !p.activo).length;
    return {
      actualizados: pausedCount,
      validados: 550,
    };
  }, []);

  const resetDemoData = useCallback(() => {
    updateClientState((prev) => ({
      productores: INITIAL_PRODUCTORES,
      consultas: INITIAL_CONSULTAS,
      ramoDemanda: BASE_RAMO_DEMANDA,
      resetCounter: prev.resetCounter + 1,
    }));
  }, []);

  const getActiveSimulatedCount = useCallback(
    (orgId: string) => {
      const org = ORGANIZACIONES.find((o) => o.id === orgId);
      const baseTotal = org?.totalMatriculadosSimulado ?? 550;
      const pausedCount = state.productores.filter(
        (p) => p.orgId === orgId && !p.activo
      ).length;
      return Math.max(0, baseTotal - pausedCount);
    },
    [state.productores]
  );

  const getTotalConsultasMes = useCallback(
    (orgId: string) => {
      const orgConsultas = state.consultas.filter(
        (c) => c.orgId === orgId
      ).length;
      return BASE_CONSULTAS_MES + orgConsultas;
    },
    [state.consultas]
  );

  const getTopRamos = useCallback(
    (limit = 3) => {
      return RAMOS_OFICIALES.map((ramo) => ({
        ramo,
        count: state.ramoDemanda[ramo] ?? 0,
      }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);
    },
    [state.ramoDemanda]
  );

  const value = useMemo<PortalContextValue>(
    () => ({
      productores: state.productores,
      consultas: state.consultas,
      ramoDemanda: state.ramoDemanda,
      resetCounter: state.resetCounter,
      toggleProductorActivo,
      updateProductor,
      registrarVisita,
      registrarConsulta,
      importarPadronSimulado,
      resetDemoData,
      getActiveSimulatedCount,
      getTotalConsultasMes,
      getTopRamos,
    }),
    [
      state.productores,
      state.consultas,
      state.ramoDemanda,
      state.resetCounter,
      toggleProductorActivo,
      updateProductor,
      registrarVisita,
      registrarConsulta,
      importarPadronSimulado,
      resetDemoData,
      getActiveSimulatedCount,
      getTotalConsultasMes,
      getTopRamos,
    ]
  );

  return (
    <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
  );
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error("usePortal debe usarse dentro de PortalProvider");
  }
  return ctx;
}
