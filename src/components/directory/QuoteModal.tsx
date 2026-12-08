"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  Store,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { usePortal } from "@/lib/store";
import { Productor, Ramo, TipoCliente } from "@/types/portal";

interface QuoteModalProps {
  productor: Productor | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultRamo?: Ramo | "";
  isEmbed?: boolean;
}

const CLIENT_TYPES: Array<{
  value: TipoCliente;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: "Empresa", label: "Empresa", icon: Building2 },
  { value: "Comercio", label: "Comercio", icon: Store },
  { value: "Particular", label: "Particular", icon: User },
];

export function formatWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("549")) return digits;
  if (digits.startsWith("54")) return `549${digits.slice(2)}`;
  if (digits.startsWith("0")) return `549${digits.slice(1)}`;
  return `549${digits}`;
}

interface QuoteModalBodyProps {
  productor: Productor;
  defaultRamo: Ramo | "";
  isEmbed: boolean;
  onClose: () => void;
}

function QuoteModalBody({
  productor,
  defaultRamo,
  isEmbed,
  onClose,
}: QuoteModalBodyProps) {
  const { registrarConsulta } = usePortal();

  const initialRamo: Ramo =
    defaultRamo && productor.ramos.includes(defaultRamo)
      ? defaultRamo
      : productor.ramos[0] ?? "Responsabilidad Civil";

  const [ramo, setRamo] = useState<Ramo>(initialRamo);
  const [tipoCliente, setTipoCliente] = useState<TipoCliente>(
    isEmbed ? "Comercio" : "Empresa"
  );
  const [comentario, setComentario] = useState("");
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const availableRamos =
    productor.ramos.length > 0
      ? productor.ramos
      : (["Responsabilidad Civil"] as Ramo[]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanComment =
      comentario.trim() ||
      "Solicito asesoramiento y cotización de cobertura vigente.";

    registrarConsulta({
      orgId: productor.orgId,
      productorId: productor.id,
      productorNombre: productor.nombre,
      ramo,
      tipoCliente,
      comentario: cleanComment,
      origen: isEmbed ? "embed-muni" : "portal",
    });

    const origenText = isEmbed
      ? "Portal Compre Neuquino (Municipalidad de Neuquén / APAS Norpatagonia)"
      : "Portal PAS — APAS Norpatagonia";

    const message = [
      `Hola ${productor.nombre}, te contacto desde ${origenText}.`,
      `• Ramo a asegurar: ${ramo}`,
      `• Tipo de cliente: ${tipoCliente}`,
      `• Consulta: ${cleanComment}`,
      `¿Podrías asesorarme con opciones de cobertura y cotización?`,
    ].join("\n");

    const phone = formatWhatsAppNumber(productor.whatsapp);
    const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    setSubmittedUrl(waUrl);
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <DialogHeader>
        <div className="flex items-center gap-3">
          <img
            src={productor.fotoUrl}
            alt={productor.nombre}
            className="size-11 rounded-full border border-slate-200 bg-slate-50 object-cover"
          />
          <div>
            <DialogTitle className="text-base font-semibold text-slate-900">
              Cotizar con {productor.nombre}
            </DialogTitle>
            <DialogDescription className="mt-0.5 flex items-center gap-1.5 text-xs text-emerald-700">
              <ShieldCheck className="size-3.5" />
              Matrícula SSN {productor.matriculaSSN} · {productor.zona}
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      {submittedUrl ? (
        <div className="space-y-4 py-2">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-emerald-950">
                  Consulta registrada con trazabilidad
                </p>
                <p className="text-xs leading-relaxed text-emerald-800">
                  Se sumó a las métricas del productor y del panel de APAS
                  Norpatagonia. Si WhatsApp no se abrió automáticamente, podés
                  continuar desde el enlace directo.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Cerrar
            </Button>
            <a
              href={submittedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
            >
              <MessageCircle className="size-4" />
              Abrir WhatsApp
              <ExternalLink className="size-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="quote-ramo"
              className="text-xs font-semibold text-slate-700"
            >
              1. Ramo a asegurar
            </Label>
            <Select
              value={ramo}
              onValueChange={(val) => {
                if (val) setRamo(val as Ramo);
              }}
            >
              <SelectTrigger id="quote-ramo" className="w-full bg-white">
                <SelectValue>{ramo}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {availableRamos.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">
              2. Tipo de cliente
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {CLIENT_TYPES.map((ct) => {
                const Icon = ct.icon;
                const active = tipoCliente === ct.value;
                return (
                  <button
                    key={ct.value}
                    type="button"
                    onClick={() => setTipoCliente(ct.value)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2.5 text-xs font-medium transition-all ${
                      active
                        ? "border-[#0F4C5C] bg-[#EBF4F6] text-[#0F4C5C] ring-1 ring-[#0F4C5C]/20"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="size-4" />
                    <span>{ct.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="quote-comment"
              className="text-xs font-semibold text-slate-700"
            >
              3. Breve comentario
            </Label>
            <Textarea
              id="quote-comment"
              rows={3}
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Ej: Habilitación comercial en Parque Industrial, necesitamos certificado de RC vigente."
              className="resize-none bg-white text-sm"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-slate-500">
              Asesoramiento directo con un productor matriculado local, sin
              costos adicionales.
            </p>
            <Button
              type="submit"
              className="bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <MessageCircle className="size-4" />
              Ir a WhatsApp
            </Button>
          </div>
        </form>
      )}
    </>
  );
}

export function QuoteModal({
  productor,
  open,
  onOpenChange,
  defaultRamo = "",
  isEmbed = false,
}: QuoteModalProps) {
  useEffect(() => {
    if (!open) return;
    if (
      isEmbed ||
      (typeof window !== "undefined" && window.self !== window.top)
    ) {
      window.parent.postMessage({ type: "PORTAL_PAS_MODAL_OPEN" }, "*");
    }
  }, [open, isEmbed]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent alignTop={isEmbed} className="sm:max-w-md">
        {open && productor ? (
          <QuoteModalBody
            key={`${productor.id}-${defaultRamo}-${isEmbed}`}
            productor={productor}
            defaultRamo={defaultRamo}
            isEmbed={isEmbed}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
