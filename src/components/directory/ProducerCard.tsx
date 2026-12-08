"use client";

import React from "react";
import {
  ChevronRight,
  MapPin,
  MessageCircle,
  Navigation,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { formatDistanceKm } from "@/lib/geo";
import { Productor } from "@/types/portal";

interface ProducerCardProps {
  productor: Productor;
  distanceKm?: number;
  onQuote: (productor: Productor) => void;
  onInspect: (productor: Productor) => void;
}

export function ProducerCard({
  productor,
  distanceKm,
  onQuote,
  onInspect,
}: ProducerCardProps) {
  const visibleRamos = productor.ramos.slice(0, 4);
  const extraRamos = Math.max(0, productor.ramos.length - visibleRamos.length);

  const visibleCompanias = productor.companias.slice(0, 3);
  const extraCompanias = Math.max(
    0,
    productor.companias.length - visibleCompanias.length
  );

  return (
    <Card className="flex h-full flex-col justify-between border-slate-200/90 bg-white shadow-xs transition-all hover:border-[#CFE3E8] hover:shadow-md">
      <div>
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3.5">
            <img
              src={productor.fotoUrl}
              alt={productor.nombre}
              className="size-14 shrink-0 rounded-2xl border border-slate-200 bg-slate-50 object-cover"
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge className="border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50">
                  <ShieldCheck className="mr-1 size-3 shrink-0" />
                  Matrícula SSN Verificada
                </Badge>
              </div>
              <h3 className="truncate text-base font-semibold tracking-tight text-slate-900">
                {productor.nombre}
              </h3>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                <span className="font-mono font-medium text-slate-600">
                  Mat. {productor.matriculaSSN}
                </span>
                <span>·</span>
                <span
                  className={
                    productor.perfilOperativo === "especialista"
                      ? "font-medium text-amber-700"
                      : "font-medium text-[#0F4C5C]"
                  }
                >
                  {productor.perfilOperativo === "integral"
                    ? "Productor Integral"
                    : "Especialista"}
                </span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3.5 pb-4">
          <div className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <div className="flex min-w-0 items-start gap-2">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#0F4C5C]" />
              <div className="min-w-0">
                <span className="font-semibold text-slate-800">
                  {productor.localidad}
                </span>
                <span className="text-slate-400"> · {productor.provincia}</span>
                <p
                  className="truncate text-slate-500"
                  title={productor.direccion}
                >
                  {productor.direccion}
                </p>
              </div>
            </div>
            {distanceKm !== undefined && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                <Navigation className="size-2.5" />
                {formatDistanceKm(distanceKm)}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
              Ramos que opera
            </p>
            <div className="flex flex-wrap gap-1.5">
              {visibleRamos.map((ramo) => (
                <span
                  key={ramo}
                  className="inline-flex items-center rounded-md border border-[#CFE3E8] bg-[#EBF4F6]/80 px-2 py-0.5 text-[11px] font-medium text-[#0F4C5C]"
                >
                  {ramo}
                </span>
              ))}
              {extraRamos > 0 && (
                <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  +{extraRamos} más
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
              Aseguradoras
            </p>
            <div className="flex flex-wrap gap-1">
              {visibleCompanias.map((comp) => (
                <span
                  key={comp}
                  className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
                >
                  {comp}
                </span>
              ))}
              {extraCompanias > 0 && (
                <span className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                  +{extraCompanias}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </div>

      <CardFooter className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/50 pt-3">
        <Button
          type="button"
          onClick={() => onQuote(productor)}
          className="h-9 w-full bg-emerald-600 font-semibold text-white shadow-xs hover:bg-emerald-700"
        >
          <MessageCircle className="size-4" />
          Cotizar por WhatsApp
        </Button>
        <button
          type="button"
          onClick={() => onInspect(productor)}
          className="inline-flex items-center justify-center gap-1 py-0.5 text-xs font-medium text-[#0F4C5C] transition-colors hover:text-[#0B3A47] hover:underline"
        >
          <span>Ver ficha completa y cursos ({productor.cursos.length})</span>
          <ChevronRight className="size-3.5" />
        </button>
      </CardFooter>
    </Card>
  );
}
