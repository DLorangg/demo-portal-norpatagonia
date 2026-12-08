"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowDownAZ,
  ChevronLeft,
  ChevronRight,
  FilterX,
  Search,
  ShieldCheck,
  Shuffle,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { ProducerCard } from "@/components/directory/ProducerCard";
import { ProducerDetailModal } from "@/components/directory/ProducerDetailModal";
import { QuoteModal } from "@/components/directory/QuoteModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getOrCreateSessionSeed,
  getServerSeedSnapshot,
  normalizeText,
  regenerateSessionSeed,
  sortEquitably,
  subscribeSessionSeed,
} from "@/lib/shuffle";
import { usePortal } from "@/lib/store";
import {
  COMPANIAS_CATALOGO,
  Compania,
  Genero,
  Organizacion,
  Productor,
  Ramo,
  RAMOS_OFICIALES,
  ZONAS_NORPATAGONIA,
} from "@/types/portal";

const PAGE_SIZE = 9;

type SortMode = "equitativo" | "alfabetico";

interface DirectoryViewProps {
  org: Organizacion;
  isEmbed?: boolean;
}

export function DirectoryView({ org, isEmbed = false }: DirectoryViewProps) {
  const { productores, getActiveSimulatedCount, registrarVisita } = usePortal();
  const rootRef = useRef<HTMLDivElement>(null);

  const [searchText, setSearchText] = useState("");
  const [selectedRamo, setSelectedRamo] = useState<string>("all");
  const [selectedCompania, setSelectedCompania] = useState<string>("all");
  const [selectedZona, setSelectedZona] = useState<string>("all");
  const [selectedGenero, setSelectedGenero] = useState<string>("all");

  const [sortMode, setSortMode] = useState<SortMode>("equitativo");
  const [shufflePulse, setShufflePulse] = useState(false);

  const [page, setPage] = useState(1);

  const [quoteTarget, setQuoteTarget] = useState<Productor | null>(null);
  const [detailTarget, setDetailTarget] = useState<Productor | null>(null);

  const subscribeSeed = useCallback(
    (listener: () => void) => subscribeSessionSeed(org.slug, listener),
    [org.slug]
  );
  const getSeed = useCallback(
    () => getOrCreateSessionSeed(org.slug),
    [org.slug]
  );
  const sessionSeed = useSyncExternalStore(
    subscribeSeed,
    getSeed,
    getServerSeedSnapshot
  );

  useEffect(() => {
    if (!isEmbed || !rootRef.current) return;
    const node = rootRef.current;

    const sendHeight = () => {
      const height = Math.ceil(node.getBoundingClientRect().height);
      window.parent.postMessage(
        { type: "portal-pas-embed-height", height },
        "*"
      );
    };

    sendHeight();
    const observer = new ResizeObserver(sendHeight);
    observer.observe(node);
    return () => observer.disconnect();
  }, [isEmbed]);

  const activeSimulatedTotal = getActiveSimulatedCount(org.id);

  const filteredProducers = useMemo(() => {
    const query = normalizeText(searchText);

    const matching = productores.filter((p) => {
      if (p.orgId !== org.id || !p.activo) return false;

      if (query) {
        const haystack = normalizeText(`${p.nombre} ${p.direccion} ${p.zona}`);
        if (!haystack.includes(query)) return false;
      }

      if (selectedRamo !== "all") {
        // Un productor integral aparece en todos los ramos que tenga tildados;
        // un especialista solo aparece cuando se buscan sus ramos específicos.
        if (!p.ramos.includes(selectedRamo as Ramo)) return false;
      }

      if (selectedCompania !== "all") {
        if (!p.companias.includes(selectedCompania as Compania)) return false;
      }

      if (selectedZona !== "all") {
        if (p.zona !== selectedZona) return false;
      }

      if (selectedGenero !== "all") {
        if (p.genero !== (selectedGenero as Genero)) return false;
      }

      return true;
    });

    if (sortMode === "alfabetico") {
      return [...matching].sort((a, b) =>
        a.nombre.localeCompare(b.nombre, "es")
      );
    }

    return sortEquitably(matching, sessionSeed);
  }, [
    productores,
    org.id,
    searchText,
    selectedRamo,
    selectedCompania,
    selectedZona,
    selectedGenero,
    sortMode,
    sessionSeed,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducers.length / PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);

  const pagedProducers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProducers.slice(start, start + PAGE_SIZE);
  }, [filteredProducers, safePage]);

  const hasActiveFilters =
    searchText.trim() !== "" ||
    selectedRamo !== "all" ||
    selectedCompania !== "all" ||
    selectedZona !== "all" ||
    selectedGenero !== "all";

  const clearFilters = () => {
    setSearchText("");
    setSelectedRamo("all");
    setSelectedCompania("all");
    setSelectedZona("all");
    setSelectedGenero("all");
    setPage(1);
  };

  const handleShuffleOrder = () => {
    regenerateSessionSeed(org.slug, sessionSeed);
    setSortMode("equitativo");
    setPage(1);
    setShufflePulse(true);
    window.setTimeout(() => setShufflePulse(false), 450);
  };

  const handleInspect = (productor: Productor) => {
    registrarVisita(productor.id);
    setDetailTarget(productor);
  };

  const startRange =
    filteredProducers.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endRange = Math.min(safePage * PAGE_SIZE, filteredProducers.length);

  return (
    <div
      ref={rootRef}
      className={
        isEmbed
          ? "bg-slate-50/70 px-3 py-5 sm:px-5"
          : "mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8"
      }
    >
      {/* Banda de respaldo institucional y contador simulado */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#CFE3E8] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 sm:items-center">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF4F6] text-[#0F4C5C]">
            <Users className="size-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-bold text-slate-900 sm:text-lg">
                {activeSimulatedTotal} productores matriculados activos
              </span>
              <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                <ShieldCheck className="mr-1 size-3" />
                Padrón SSN al día
              </Badge>
            </div>
            <p className="text-xs text-slate-500">
              {org.nombre} · {org.jurisdiccion} (muestra interactiva de{" "}
              {productores.filter((p) => p.orgId === org.id && p.activo).length}{" "}
              perfiles cargados, paginados de a {PAGE_SIZE})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
            {sortMode === "equitativo" ? (
              <Shuffle className="size-3.5 text-[#0F4C5C]" />
            ) : (
              <ArrowDownAZ className="size-3.5 text-[#0F4C5C]" />
            )}
            <span className="font-medium text-slate-700">Orden:</span>
            <Select
              value={sortMode}
              onValueChange={(val) => {
                if (val === "equitativo" || val === "alfabetico") {
                  setSortMode(val);
                  setPage(1);
                }
              }}
            >
              <SelectTrigger
                size="sm"
                className="h-6 border-0 bg-transparent px-1 font-semibold text-[#0F4C5C] shadow-none focus-visible:ring-0"
              >
                <SelectValue>
                  {sortMode === "equitativo"
                    ? "Aleatorio equitativo"
                    : "Alfabético (A-Z)"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="equitativo">Aleatorio equitativo</SelectItem>
                <SelectItem value="alfabetico">Alfabético (A-Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleShuffleOrder}
            className="h-9 border-[#CFE3E8] bg-white text-xs font-medium text-[#0F4C5C] hover:bg-[#EBF4F6]"
          >
            <Shuffle
              className={`size-3.5 transition-transform duration-300 ${
                shufflePulse ? "rotate-180" : ""
              }`}
            />
            Mezclar orden
          </Button>
        </div>
      </div>

      {/* Barra de filtros combinables */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-600 uppercase">
            <SlidersHorizontal className="size-3.5 text-[#0F4C5C]" />
            <span>Filtrar productores asesores</span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F4C5C] hover:underline"
            >
              <FilterX className="size-3.5" />
              Limpiar filtros
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar por nombre o dirección..."
              className="h-9 bg-slate-50/60 pl-9 text-sm"
            />
          </div>

          <Select
            value={selectedRamo}
            onValueChange={(val) => {
              setSelectedRamo(val ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-full bg-slate-50/60 text-xs">
              <SelectValue>
                {selectedRamo === "all" ? "Todos los ramos (10)" : selectedRamo}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los ramos (10)</SelectItem>
              {RAMOS_OFICIALES.map((ramo) => (
                <SelectItem key={ramo} value={ramo}>
                  {ramo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={selectedCompania}
            onValueChange={(val) => {
              setSelectedCompania(val ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-full bg-slate-50/60 text-xs">
              <SelectValue>
                {selectedCompania === "all"
                  ? "Todas las compañías"
                  : selectedCompania}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las compañías</SelectItem>
              {COMPANIAS_CATALOGO.map((comp) => (
                <SelectItem key={comp} value={comp}>
                  {comp}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={selectedZona}
            onValueChange={(val) => {
              setSelectedZona(val ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-full bg-slate-50/60 text-xs">
              <SelectValue>
                {selectedZona === "all" ? "Todas las zonas" : selectedZona}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las zonas</SelectItem>
              {ZONAS_NORPATAGONIA.map((zona) => (
                <SelectItem key={zona} value={zona}>
                  {zona}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={selectedGenero}
            onValueChange={(val) => {
              setSelectedGenero(val ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-full bg-slate-50/60 text-xs">
              <SelectValue>
                {selectedGenero === "all"
                  ? "Todos los géneros"
                  : selectedGenero}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los géneros</SelectItem>
              <SelectItem value="Femenino">Femenino</SelectItem>
              <SelectItem value="Masculino">Masculino</SelectItem>
              <SelectItem value="Otro">Otro</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
          <span>
            {filteredProducers.length === 0
              ? "No se encontraron productores con los filtros aplicados."
              : `Mostrando ${startRange}–${endRange} de ${filteredProducers.length} perfiles disponibles`}
          </span>
          {selectedRamo !== "all" && (
            <span className="text-[11px] text-[#0F4C5C]">
              Mostrando productores integrales y especialistas habilitados en{" "}
              <strong>{selectedRamo}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Grilla de tarjetas o estado vacío */}
      {pagedProducers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-800">
            No hay coincidencias para esa combinación de filtros
          </p>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Probá quitando alguno de los filtros de ramo, compañía o zona para
            ver más Productores Asesores matriculados.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            className="mt-4 border-[#CFE3E8] text-[#0F4C5C] hover:bg-[#EBF4F6]"
          >
            <FilterX className="size-4" />
            Restablecer filtros
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {pagedProducers.map((productor) => (
            <ProducerCard
              key={productor.id}
              productor={productor}
              onQuote={setQuoteTarget}
              onInspect={handleInspect}
            />
          ))}
        </div>
      )}

      {/* Paginación de a 9 tarjetas */}
      {filteredProducers.length > PAGE_SIZE && (
        <div className="mt-7 flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row">
          <p className="text-xs text-slate-500">
            Página <strong>{safePage}</strong> de <strong>{totalPages}</strong>{" "}
            · {PAGE_SIZE} tarjetas por página
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="size-4" />
              Anterior
            </Button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNum) => (
                <Button
                  key={pageNum}
                  type="button"
                  size="sm"
                  variant={pageNum === safePage ? "default" : "outline"}
                  onClick={() => setPage(pageNum)}
                  className={
                    pageNum === safePage
                      ? "bg-[#0F4C5C] text-white hover:bg-[#0B3A47]"
                      : ""
                  }
                >
                  {pageNum}
                </Button>
              )
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Siguiente
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Modales */}
      <QuoteModal
        productor={quoteTarget}
        open={Boolean(quoteTarget)}
        onOpenChange={(open) => {
          if (!open) setQuoteTarget(null);
        }}
        defaultRamo={selectedRamo !== "all" ? (selectedRamo as Ramo) : ""}
        isEmbed={isEmbed}
      />

      <ProducerDetailModal
        productor={detailTarget}
        open={Boolean(detailTarget)}
        onOpenChange={(open) => {
          if (!open) setDetailTarget(null);
        }}
        onRequestQuote={(p) => setQuoteTarget(p)}
      />
    </div>
  );
}
