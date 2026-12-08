"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  MapPin,
  Search,
  ShieldCheck,
  TrendingUp,
  Upload,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { normalizeText } from "@/lib/shuffle";
import { usePortal } from "@/lib/store";

const ORG_ID = "org-norpatagonia";

type StatusFilter = "todos" | "activos" | "pausados";

export default function AdminPage() {
  const {
    productores,
    consultas,
    toggleProductorActivo,
    importarPadronSimulado,
    getActiveSimulatedCount,
    getTotalConsultasMes,
    getTopRamos,
  } = usePortal();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("todos");

  const [importOpen, setImportOpen] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string>("");
  const [importDone, setImportDone] = useState<{
    validados: number;
    actualizados: number;
  } | null>(null);

  const orgProductores = useMemo(
    () => productores.filter((p) => p.orgId === ORG_ID),
    [productores]
  );

  const activeSampleCount = useMemo(
    () => orgProductores.filter((p) => p.activo).length,
    [orgProductores]
  );

  const pausedSampleCount = orgProductores.length - activeSampleCount;
  const activeSimulatedTotal = getActiveSimulatedCount(ORG_ID);
  const totalConsultasMes = getTotalConsultasMes(ORG_ID);
  const topRamos = getTopRamos(3);
  const maxRamoCount = Math.max(1, topRamos[0]?.count ?? 1);

  const clientBreakdown = useMemo(() => {
    const counts = { Empresa: 0, Comercio: 0, Particular: 0 };
    for (const c of consultas) {
      if (c.orgId === ORG_ID) {
        counts[c.tipoCliente] += 1;
      }
    }
    return counts;
  }, [consultas]);

  const filteredRows = useMemo(() => {
    const q = normalizeText(searchQuery);
    return orgProductores.filter((p) => {
      if (statusFilter === "activos" && !p.activo) return false;
      if (statusFilter === "pausados" && p.activo) return false;

      if (!q) return true;
      const haystack = normalizeText(
        `${p.nombre} ${p.matriculaSSN} ${p.zona} ${p.direccion}`
      );
      return haystack.includes(q);
    });
  }, [orgProductores, searchQuery, statusFilter]);

  const handleConfirmImport = () => {
    const res = importarPadronSimulado();
    setImportDone(res);
  };

  return (
    <div className="min-h-full flex-1 bg-slate-50">
      {/* Header institucional Panel Admin */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-3.5">
            <div className="flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-xs">
              <img
                src="/logos/apas-norpatagonia.png"
                alt="APAS Norpatagonia"
                className="h-10 w-auto object-contain"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold tracking-wider text-[#0F4C5C] uppercase">
                  Administración Institucional · Marca Blanca
                </span>
                <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                  <ShieldCheck className="mr-1 size-3" />
                  Control de Padrón en Tiempo Real
                </Badge>
              </div>
              <h1 className="mt-0.5 text-xl font-bold text-slate-900 sm:text-2xl">
                Panel de Gestión — APAS Norpatagonia
              </h1>
            </div>
          </div>

          <Button
            type="button"
            onClick={() => {
              setImportDone(null);
              setSelectedFileName("");
              setImportOpen(true);
            }}
            className="bg-[#0F4C5C] text-white hover:bg-[#0B3A47]"
          >
            <FileSpreadsheet className="size-4" />
            Importar padrón (Excel/CSV)
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* 3 KPIs superiores */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* KPI 1: Consultas retenidas en Neuquén */}
          <Card className="border-slate-200 bg-white shadow-xs">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Consultas retenidas en Neuquén este mes
                </CardDescription>
                <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <TrendingUp className="size-4" />
                </span>
              </div>
              <CardTitle className="text-3xl font-bold tracking-tight text-slate-900">
                {totalConsultasMes}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-slate-600">
              <p className="text-emerald-700 font-medium">
                +18% vs. mes anterior · Trazabilidad directa vía WhatsApp
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  Empresas: {clientBreakdown.Empresa} recientes
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  Comercios: {clientBreakdown.Comercio} recientes
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  Particulares: {clientBreakdown.Particular} recientes
                </span>
              </div>
            </CardContent>
          </Card>

          {/* KPI 2: Productores activos (con cuota al día) */}
          <Card className="border-slate-200 bg-white shadow-xs">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Productores activos (cuota al día)
                </CardDescription>
                <span className="flex size-8 items-center justify-center rounded-lg bg-[#EBF4F6] text-[#0F4C5C]">
                  <Users className="size-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <CardTitle className="text-3xl font-bold tracking-tight text-slate-900">
                  {activeSimulatedTotal}
                </CardTitle>
                <span className="text-xs font-medium text-slate-500">
                  de 550 matriculados
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-slate-600">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{
                    width: `${Math.round((activeSimulatedTotal / 550) * 100)}%`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between pt-0.5 text-[11px]">
                <span className="text-slate-600">
                  Muestra operativa:{" "}
                  <strong>
                    {activeSampleCount} / {orgProductores.length} activos
                  </strong>
                </span>
                {pausedSampleCount > 0 ? (
                  <span className="font-semibold text-amber-700">
                    {pausedSampleCount} pausado{pausedSampleCount > 1 ? "s" : ""}
                  </span>
                ) : (
                  <span className="font-medium text-emerald-700">
                    100% visibles
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* KPI 3: Top 3 ramos más buscados (gráfico simple) */}
          <Card className="border-slate-200 bg-white shadow-xs">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Top 3 ramos más buscados
                </CardDescription>
                <span className="flex size-8 items-center justify-center rounded-lg bg-[#EBF4F6] text-[#0F4C5C]">
                  <BarChart3 className="size-4" />
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {topRamos.map((item, idx) => {
                const pct = Math.round((item.count / maxRamoCount) * 100);
                return (
                  <div key={item.ramo} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-medium text-slate-800">
                        {idx + 1}. {item.ramo}
                      </span>
                      <span className="ml-2 shrink-0 font-mono font-semibold text-[#0F4C5C]">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          idx === 0
                            ? "bg-[#0F4C5C]"
                            : idx === 1
                            ? "bg-emerald-600"
                            : "bg-sky-600"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </section>

        {/* Tabla de productores con buscador y Switch Activo / Pausado */}
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader className="border-b border-slate-100 pb-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="text-base font-semibold text-slate-900">
                  Padrón de Productores Asesores ({orgProductores.length})
                </CardTitle>
                <CardDescription className="text-xs">
                  Al cambiar el switch a <strong>Pausado</strong>, el productor
                  desaparece inmediatamente del buscador en{" "}
                  <strong>/norpatagonia</strong> y{" "}
                  <strong>/demo-muni</strong>.
                </CardDescription>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar nombre, matrícula o zona..."
                    className="h-9 bg-slate-50 pl-9 text-xs"
                  />
                </div>

                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                  {(
                    [
                      { id: "todos", label: "Todos" },
                      { id: "activos", label: "Activos" },
                      { id: "pausados", label: "Pausados" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                        statusFilter === tab.id
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                    <TableHead className="pl-4 text-xs">Productor</TableHead>
                    <TableHead className="text-xs">Matrícula SSN</TableHead>
                    <TableHead className="text-xs">Perfil y Ramos</TableHead>
                    <TableHead className="text-right text-xs">
                      Visitas / Cotiz.
                    </TableHead>
                    <TableHead className="text-xs">Estado</TableHead>
                    <TableHead className="pr-4 text-right text-xs">
                      Activo / Pausado
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRows.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-10 text-center text-xs text-slate-500"
                      >
                        No se encontraron productores con ese criterio.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRows.map((p) => (
                      <TableRow
                        key={p.id}
                        className={p.activo ? "" : "bg-slate-50/80 opacity-75"}
                      >
                        <TableCell className="pl-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.fotoUrl}
                              alt={p.nombre}
                              className="size-9 shrink-0 rounded-full border border-slate-200 bg-slate-50 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900">
                                {p.nombre}
                              </p>
                              <p className="flex items-center gap-1 text-[11px] text-slate-500">
                                <MapPin className="size-3 text-[#0F4C5C]" />
                                {p.zona}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="font-mono text-xs font-medium text-slate-700">
                          {p.matriculaSSN}
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex rounded px-1.5 py-0.5 text-[11px] font-medium ${
                                p.perfilOperativo === "integral"
                                  ? "bg-[#EBF4F6] text-[#0F4C5C]"
                                  : "bg-amber-50 text-amber-800"
                              }`}
                            >
                              {p.perfilOperativo === "integral"
                                ? "Integral"
                                : "Especialista"}
                            </span>
                            <span className="text-xs text-slate-500">
                              {p.ramos.length} ramos
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className="text-right font-mono text-xs text-slate-700">
                          {p.visitasMes} /{" "}
                          <strong className="text-emerald-700">
                            {p.consultasMes}
                          </strong>
                        </TableCell>

                        <TableCell>
                          {p.activo ? (
                            <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                              Activo
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="border-amber-300 bg-amber-50 text-amber-800"
                            >
                              Pausado
                            </Badge>
                          )}
                        </TableCell>

                        <TableCell className="pr-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <span className="hidden text-[11px] text-slate-500 sm:inline">
                              {p.activo ? "Visible" : "Oculto"}
                            </span>
                            <Switch
                              checked={p.activo}
                              onCheckedChange={() => toggleProductorActivo(p.id)}
                              aria-label={`Cambiar estado de ${p.nombre}`}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Últimas consultas registradas con trazabilidad */}
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Registro reciente de trazabilidad (Consultas enviadas por WhatsApp)
            </CardTitle>
            <CardDescription className="text-xs">
              Cada cotización iniciada desde el Portal APAS o desde la Web
              Municipal queda registrada para medir retención local.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {consultas.slice(0, 6).map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {c.ramo}
                      </span>
                      <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200">
                        {c.tipoCliente}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                          c.origen === "embed-muni"
                            ? "bg-sky-50 text-sky-800 ring-1 ring-sky-200"
                            : "bg-[#EBF4F6] text-[#0F4C5C] ring-1 ring-[#CFE3E8]"
                        }`}
                      >
                        {c.origen === "embed-muni"
                          ? "Web Muni (Embed)"
                          : "Portal APAS"}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      Derivado a <strong>{c.productorNombre}</strong> · &ldquo;
                      {c.comentario}&rdquo;
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-slate-400">
                    {new Date(c.createdAt).toLocaleDateString("es-AR", {
                      day: "2-digit",
                      month: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Modal simulado Importar padrón (Excel/CSV) */}
      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <FileSpreadsheet className="size-5 text-[#0F4C5C]" />
              Importar padrón de socios (Excel / CSV)
            </DialogTitle>
            <DialogDescription className="text-xs">
              Sincronizá la nómina administrativa de cuotas al día con el
              directorio público y sus sitios embebidos.
            </DialogDescription>
          </DialogHeader>

          {importDone ? (
            <div className="space-y-3 py-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-emerald-950">
                      Padrón validado correctamente (simulación)
                    </p>
                    <p className="text-emerald-800">
                      Se verificaron{" "}
                      <strong>{importDone.validados} matrículas SSN</strong> en
                      el archivo{" "}
                      <strong>
                        {selectedFileName || "padron_apas_norpatagonia_2026.csv"}
                      </strong>
                      . Estado de cuota al día sincronizado.
                    </p>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  onClick={() => setImportOpen(false)}
                  className="bg-[#0F4C5C] text-white hover:bg-[#0B3A47]"
                >
                  Listo
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-4 py-1">
              <label
                htmlFor="padron-file"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition-colors hover:border-[#0F4C5C]/50 hover:bg-[#EBF4F6]/40"
              >
                <Upload className="size-6 text-[#0F4C5C]" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-slate-800">
                    {selectedFileName
                      ? `Archivo seleccionado: ${selectedFileName}`
                      : "Hacé clic para seleccionar .CSV o .XLSX"}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Columnas esperadas: Matrícula SSN, Nombre, Estado Cuota,
                    Email
                  </p>
                </div>
                <input
                  id="padron-file"
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={(e) =>
                    setSelectedFileName(e.target.files?.[0]?.name ?? "")
                  }
                  className="hidden"
                />
              </label>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
                Podés ejecutar la validación directamente con el lote de prueba{" "}
                <span className="font-mono font-medium">
                  padron_apas_norpatagonia_2026.csv
                </span>{" "}
                sin subir un archivo real.
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setImportOpen(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  onClick={handleConfirmImport}
                  className="bg-[#0F4C5C] text-white hover:bg-[#0B3A47]"
                >
                  Procesar padrón
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
