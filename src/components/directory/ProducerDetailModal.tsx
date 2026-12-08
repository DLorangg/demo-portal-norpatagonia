"use client";

import React, { useEffect } from "react";
import {
  Award,
  Building,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}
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
  isEmbed?: boolean;
}

function normalizeInstagramUrl(value: string): string {
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const handle = trimmed.replace(/^@/, "");
  return `https://instagram.com/${handle}`;
}

function normalizeHttpUrl(value: string): string {
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function ProducerDetailModal({
  productor,
  open,
  onOpenChange,
  onRequestQuote,
  isEmbed = false,
}: ProducerDetailModalProps) {
  useEffect(() => {
    if (!open) return;
    if (
      isEmbed ||
      (typeof window !== "undefined" && window.self !== window.top)
    ) {
      window.parent.postMessage({ type: "PORTAL_PAS_MODAL_OPEN" }, "*");
    }
  }, [open, isEmbed]);

  if (!productor) return null;

  const hasSocialLinks = Boolean(
    productor.instagram?.trim() ||
      productor.linkedin?.trim() ||
      productor.sitioWeb?.trim() ||
      productor.email?.trim()
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        alignTop={isEmbed}
        className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
      >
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
                <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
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
                  {productor.direccion} —{" "}
                  <strong>
                    {productor.localidad}, {productor.provincia}
                  </strong>
                </span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Separator />

        <div className="space-y-4">
          {hasSocialLinks && (
            <div>
              <h4 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Canales digitales y contacto
              </h4>
              <div className="flex flex-wrap gap-2">
                {productor.instagram?.trim() && (
                  <a
                    href={normalizeInstagramUrl(productor.instagram)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#CFE3E8] hover:bg-[#EBF4F6]/60 hover:text-[#0F4C5C]"
                  >
                    <InstagramIcon className="size-3.5 text-pink-600" />
                    <span>{productor.instagram.trim()}</span>
                    <ExternalLink className="size-3 text-slate-400" />
                  </a>
                )}

                {productor.linkedin?.trim() && (
                  <a
                    href={normalizeHttpUrl(productor.linkedin)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#CFE3E8] hover:bg-[#EBF4F6]/60 hover:text-[#0F4C5C]"
                  >
                    <LinkedinIcon className="size-3.5 text-sky-700" />
                    <span>LinkedIn</span>
                    <ExternalLink className="size-3 text-slate-400" />
                  </a>
                )}

                {productor.sitioWeb?.trim() && (
                  <a
                    href={normalizeHttpUrl(productor.sitioWeb)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#CFE3E8] hover:bg-[#EBF4F6]/60 hover:text-[#0F4C5C]"
                  >
                    <Globe className="size-3.5 text-[#0F4C5C]" />
                    <span>Sitio web</span>
                    <ExternalLink className="size-3 text-slate-400" />
                  </a>
                )}

                {productor.email?.trim() && (
                  <a
                    href={`mailto:${productor.email.trim()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#CFE3E8] hover:bg-[#EBF4F6]/60 hover:text-[#0F4C5C]"
                  >
                    <Mail className="size-3.5 text-emerald-600" />
                    <span>{productor.email.trim()}</span>
                  </a>
                )}
              </div>
            </div>
          )}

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
