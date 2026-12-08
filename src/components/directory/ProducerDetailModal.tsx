"use client";

import React from "react";
import {
  Award,
  Building,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Productor } from "@/types/portal";

interface ProducerDetailModalProps {
  productor: Productor | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRequestQuote: (productor: Productor) => void;
}

export function ProducerDetailModal({
  productor,
  open,
  onOpenChange,
  onRequestQuote,
}: ProducerDetailModalProps) {
  if (!productor) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start gap-3.5 pr-6">
            <img
              src={productor.fotoUrl}
              alt={productor.nombre}
              className="size-16 shrink-0 rounded-2xl border border-slate-200 bg-slate-50 object-cover"
            />
            <div className="space-y-1">
              <DialogTitle className="text-lg font-semibold text-slate-900">
                {productor.nombre}
              </DialogTitle>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50">
                  <ShieldCheck className="mr-1 size-3.5" />
                  Matrícula SSN Verificada · {productor.matriculaSSN}
                </Badge>
                <Badge
                  variant="outline"
                  className="border-[#CFE3E8] bg-[#EBF4F6] text-[#0F4C5C]"
                >
                  {productor.perfilOperativo === "integral"
                    ? "Productor Integral"
                    : "Especialista"}
                </Badge>
              </div>
              <DialogDescription className="flex items-center gap-1.5 pt-1 text-xs text-slate-600">
                <MapPin className="size-3.5 shrink-0 text-[#0F4C5C]" />
                <span>
                  {productor.direccion} — <strong>{productor.zona}</strong>
                </span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Separator />

        <div className="space-y-4">
          <div>
            <h4 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Ramos habilitados ({productor.ramos.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {productor.ramos.map((ramo) => (
                <span
                  key={ramo}
                  className="inline-flex items-center rounded-md border border-[#CFE3E8] bg-[#EBF4F6]/80 px-2.5 py-1 text-xs font-medium text-[#0F4C5C]"
                >
                  {ramo}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <Building className="size-3.5" />
              Compañías aseguradoras con las que opera
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {productor.companias.map((comp) => (
                <span
                  key={comp}
                  className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {comp}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <Award className="size-3.5 text-emerald-600" />
              Capacitaciones y cursos declarados
            </h4>
            {productor.cursos.length > 0 ? (
              <ul className="space-y-1.5">
                {productor.cursos.map((curso, idx) => (
                  <li
                    key={`${curso}-${idx}`}
                    className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs text-slate-700"
                  >
                    <span className="mt-1 size-1.5 shrink-0 rounded-full bg-[#0F4C5C]" />
                    <span>{curso}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">
                Sin capacitaciones adicionales cargadas.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cerrar
          </Button>
          <Button
            type="button"
            className="bg-emerald-600 text-white hover:bg-emerald-700"
            onClick={() => {
              onOpenChange(false);
              onRequestQuote(productor);
            }}
          >
            <MessageCircle className="size-4" />
            Cotizar por WhatsApp
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
