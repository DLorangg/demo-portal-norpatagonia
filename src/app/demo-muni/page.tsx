"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Code2,
  Factory,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function DemoMuniPage() {
  const [iframeHeight, setIframeHeight] = useState<number>(1120);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== "object") return;

      if (
        event.data.type === "portal-pas-embed-height" &&
        typeof event.data.height === "number"
      ) {
        setIframeHeight(Math.max(700, event.data.height + 12));
      }

      if (event.data.type === "PORTAL_PAS_MODAL_OPEN") {
        iframeRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-slate-100/80">
      {/* Encabezado simulado de la Municipalidad de Neuquén */}
      <header className="border-b-4 border-sky-600 bg-[#0B2545] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3.5">
            <div className="flex shrink-0 items-center justify-center rounded-xl bg-white px-3 py-1.5 shadow-sm">
              <img
                src="/logos/muni-neuquen.png"
                alt="Municipalidad de Neuquén"
                className="h-11 w-auto object-contain sm:h-12"
              />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
                Municipalidad de Neuquén · Sitio Institucional Simulado
              </p>
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                Dirección de Comercio e Industria
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-white/10 px-3 py-1 font-medium text-slate-200 ring-1 ring-white/15">
              Trámites y Habilitaciones
            </span>
            <span className="rounded-full bg-sky-500/20 px-3 py-1 font-semibold text-sky-200 ring-1 ring-sky-400/30">
              Programa Compre Neuquino de Servicios
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* Bloque informativo de requisito de Seguro RC */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl space-y-2.5">
              <Badge className="border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-50">
                Requisito Obligatorio de Habilitación
              </Badge>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Seguro de Responsabilidad Civil para Habilitaciones Comerciales
                y Radicación en el Parque Industrial (PIN)
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Para obtener o renovar la licencia comercial en la ciudad de
                Neuquén —así como para radicar establecimientos logísticos o
                industriales en el Parque Industrial (PIN)— los solicitantes deben
                acreditar una póliza vigente de{" "}
                <strong className="text-slate-900">
                  Responsabilidad Civil Comprensiva / Linderos
                </strong>{" "}
                y, según actividad, cobertura de{" "}
                <strong className="text-slate-900">
                  Incendio / Integral de Comercio
                </strong>{" "}
                y{" "}
                <strong className="text-slate-900">
                  Riesgos del Trabajo (ART)
                </strong>
                .
              </p>
            </div>

            <div className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 lg:w-80">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-emerald-950">
                    Compre Neuquino de Servicios
                  </p>
                  <p className="leading-relaxed text-emerald-900">
                    Mediante convenio institucional con{" "}
                    <strong>APAS Norpatagonia</strong>, podés cotizar tu póliza
                    con Productores Asesores matriculados locales, reteniendo el
                    asesoramiento y el valor económico en la provincia.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <FileCheck2 className="mt-0.5 size-5 shrink-0 text-[#0B2545]" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Habilitación Comercial
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Presentación de certificado de cobertura de Responsabilidad
                  Civil acorde al rubro y superficie del local.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <Factory className="mt-0.5 size-5 shrink-0 text-[#0B2545]" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Radicación en Parque Industrial
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Coberturas de RC Comprensiva, ART y Caución para empresas de
                  servicios, logística y naves industriales en PIN.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Verificación SSN Garantizada
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Todos los productores del buscador embebido poseen matrícula
                  activa supervisada por la SSN.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bloque destacado que incrusta vía iframe /embed/norpatagonia */}
        <section className="overflow-hidden rounded-2xl border-2 border-[#0F4C5C]/25 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-[#CFE3E8] bg-[#EBF4F6]/80 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex shrink-0 items-center justify-center rounded-lg border border-[#CFE3E8] bg-white px-2.5 py-1 shadow-xs">
                <img
                  src="/logos/apas-norpatagonia.png"
                  alt="APAS Norpatagonia"
                  className="h-8 w-auto object-contain sm:h-9"
                />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0F4C5C] sm:text-base">
                  Buscador Oficial de Productores Asesores — Convenio APAS
                  Norpatagonia
                </h3>
                <p className="text-xs text-slate-600">
                  Filtrá por ramo (ej. Responsabilidad Civil o ART), zona y
                  compañía para cotizar por WhatsApp en el acto.
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[#CFE3E8] bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#0F4C5C]">
              <Code2 className="size-3.5" />
              iframe: /embed/norpatagonia (Ciudad de Neuquén)
            </span>
          </div>

          <iframe
            ref={iframeRef}
            src="/embed/norpatagonia?localidades=Neuquén+Capital,Parque+Industrial&lockLocalidad=true"
            title="Directorio Embebido Portal PAS — APAS Norpatagonia"
            style={{ height: `${iframeHeight}px` }}
            className="w-full scroll-mt-14 border-0 bg-slate-50/70 transition-[height] duration-200"
          />
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <p>
            Simulación de integración municipal ·{" "}
            <strong>Dirección de Comercio — Municipalidad de Neuquén</strong>
          </p>
          <p>
            Widget conectado en vivo con el padrón de{" "}
            <strong>APAS Norpatagonia</strong>.
          </p>
        </div>
      </footer>
    </div>
  );
}
