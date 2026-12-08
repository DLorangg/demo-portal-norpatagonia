import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
  return {
    title: org ? `${org.nombre} — Widget Embebible` : "Portal PAS Embed",
  };
}

export default async function EmbedDirectoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ org: string }>;
  searchParams: Promise<{
    provincia?: string;
    localidades?: string;
    lockLocalidad?: string;
  }>;
}) {
  const { org: orgSlug } = await params;
  const resolvedSearchParams = await searchParams;
  const org = getOrganizacionBySlug(orgSlug);

  if (!org) {
    notFound();
  }

  const lockedLocalidades = resolvedSearchParams.localidades
    ? resolvedSearchParams.localidades
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  const lockLocalidad = resolvedSearchParams.lockLocalidad === "true";

  return (
    <div
      className="min-h-screen bg-slate-50/70"
      style={{ "--org-primary": org.colorPrimario } as React.CSSProperties}
    >
      <DirectoryView
        org={org}
        isEmbed={true}
        initialProvincia={resolvedSearchParams.provincia}
        lockedLocalidades={lockedLocalidades}
        lockLocalidad={lockLocalidad}
      />
    </div>
  );
}
