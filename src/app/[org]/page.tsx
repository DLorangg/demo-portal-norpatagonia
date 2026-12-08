import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { DirectoryView } from "@/components/directory/DirectoryView";
import { getOrganizacionBySlug, ORGANIZACIONES } from "@/data/mockData";

export function generateStaticParams() {
  return ORGANIZACIONES.map((org) => ({ org: org.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ org: string }>;
}): Promise<Metadata> {
  const { org: orgSlug } = await params;
  const org = getOrganizacionBySlug(orgSlug);
  if (!org) {
    return { title: "Portal PAS" };
  }
  return {
    title: `Portal PAS — ${org.nombre}`,
    description: `Directorio oficial de Productores Asesores de Seguros matriculados (SSN) de ${org.nombre}.`,
  };
}

export default async function OrgDirectoryPage({
  params,
}: {
  params: Promise<{ org: string }>;
}) {
  const { org: orgSlug } = await params;
  const org = getOrganizacionBySlug(orgSlug);

  if (!org) {
    notFound();
  }

  return (
    <div
      className="flex min-h-full flex-1 flex-col bg-slate-50"
      style={{ "--org-primary": org.colorPrimario } as React.CSSProperties}
    >
      {/* Header institucional marca blanca */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-xs">
              <img
                src={org.logoUrl}
                alt={org.nombre}
                className="h-10 w-auto object-contain sm:h-11"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold tracking-wider text-[#0F4C5C] uppercase">
                  Portal PAS · Directorio Oficial
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                  <ShieldCheck className="size-3" />
                  Respaldo Institucional
                </span>
              </div>
              <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {org.nombre}
              </h1>
              <p className="text-sm text-slate-600">{org.subtitulo}</p>
            </div>
          </div>

          <div className="rounded-xl border border-[#CFE3E8] bg-[#EBF4F6]/60 px-4 py-3 text-xs text-slate-700 lg:max-w-sm">
            <p className="font-semibold text-[#0F4C5C]">
              Asesoramiento local matriculado SSN
            </p>
            <p className="mt-0.5 leading-relaxed text-slate-600">
              Conectá de forma directa y gratuita con productores habilitados en{" "}
              {org.jurisdiccion}.
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <DirectoryView org={org} isEmbed={false} />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <p>
            <strong>Portal PAS</strong> · Arquitectura multi-tenant para{" "}
            {org.nombre} y asociaciones APAS de Argentina.
          </p>
          <p>
            Matrículas verificadas ante la Superintendencia de Seguros de la
            Nación (SSN).
          </p>
        </div>
      </footer>
    </div>
  );
}
