"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Eye,
  ExternalLink,
  Globe,
  Lock,
  Mail,
  MessageSquareQuote,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
} from "lucide-react";
import { formatWhatsAppNumber } from "@/components/directory/QuoteModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { usePortal } from "@/lib/store";
import {
  COMPANIAS_CATALOGO,
  Compania,
  LOCALIDADES_POR_PROVINCIA,
  PerfilOperativo,
  Productor,
  Provincia,
  PROVINCIAS_NORPATAGONIA,
  Ramo,
  RAMOS_OFICIALES,
  ZONAS_NORPATAGONIA,
} from "@/types/portal";

interface ProfileEditorProps {
  currentProducer: Productor;
  productores: Productor[];
  onSelectProducer: (id: string) => void;
  onSaveProducer: (id: string, patch: Partial<Productor>) => void;
}

function ProfileEditor({
  currentProducer,
  productores,
  onSelectProducer,
  onSaveProducer,
}: ProfileEditorProps) {
  const [direccion, setDireccion] = useState(currentProducer.direccion);
  const [provincia, setProvincia] = useState<Provincia>(
    currentProducer.provincia
  );
  const [localidad, setLocalidad] = useState(currentProducer.localidad);
  const [whatsapp, setWhatsapp] = useState(currentProducer.whatsapp);
  const [fotoUrl, setFotoUrl] = useState(currentProducer.fotoUrl);
  const [instagram, setInstagram] = useState(currentProducer.instagram ?? "");
  const [linkedin, setLinkedin] = useState(currentProducer.linkedin ?? "");
  const [sitioWeb, setSitioWeb] = useState(currentProducer.sitioWeb ?? "");
  const [email, setEmail] = useState(currentProducer.email ?? "");
  const [perfilOperativo, setPerfilOperativo] = useState<PerfilOperativo>(
    currentProducer.perfilOperativo
  );
  const [ramos, setRamos] = useState<Ramo[]>(currentProducer.ramos);
  const [companias, setCompanias] = useState<Compania[]>(
    currentProducer.companias
  );
  const [cursos, setCursos] = useState<string[]>(currentProducer.cursos);
  const [nuevoCurso, setNuevoCurso] = useState("");
  const [savedFeedback, setSavedFeedback] = useState(false);

  const toggleRamo = (ramo: Ramo) => {
    setRamos((prev) =>
      prev.includes(ramo) ? prev.filter((r) => r !== ramo) : [...prev, ramo]
    );
    setSavedFeedback(false);
  };

  const toggleCompania = (compania: Compania) => {
    setCompanias((prev) =>
      prev.includes(compania)
        ? prev.filter((c) => c !== compania)
        : [...prev, compania]
    );
    setSavedFeedback(false);
  };

  const handleAddCurso = () => {
    const clean = nuevoCurso.trim();
    if (!clean) return;
    setCursos((prev) => [...prev, clean]);
    setNuevoCurso("");
    setSavedFeedback(false);
  };

  const handleRemoveCurso = (idx: number) => {
    setCursos((prev) => prev.filter((_, i) => i !== idx));
    setSavedFeedback(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFotoUrl(reader.result);
        setSavedFeedback(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProducer(currentProducer.id, {
      direccion: direccion.trim() || currentProducer.direccion,
      provincia,
      localidad,
      zona: localidad,
      whatsapp: formatWhatsAppNumber(whatsapp || currentProducer.whatsapp),
      fotoUrl: fotoUrl.trim() || currentProducer.fotoUrl,
      instagram: instagram.trim() || undefined,
      linkedin: linkedin.trim() || undefined,
      sitioWeb: sitioWeb.trim() || undefined,
      email: email.trim() || undefined,
      perfilOperativo,
      ramos,
      companias,
      cursos,
    });
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 3500);
  };

  return (
    <div className="min-h-full flex-1 bg-slate-50">
      {/* Header del área privada del productor */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-3.5">
            <div className="hidden shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-xs sm:flex">
              <img
                src="/logos/apas-norpatagonia.png"
                alt="APAS Norpatagonia"
                className="h-9 w-auto object-contain"
              />
            </div>
            <img
              src={fotoUrl || currentProducer.fotoUrl}
              alt={currentProducer.nombre}
              className="size-13 rounded-2xl border border-slate-200 bg-slate-50 object-cover"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold tracking-wider text-[#0F4C5C] uppercase">
                  Autogestión del Productor · APAS Norpatagonia
                </span>
                <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                  <ShieldCheck className="mr-1 size-3" />
                  Mat. SSN {currentProducer.matriculaSSN}
                </Badge>
              </div>
              <h1 className="mt-0.5 text-xl font-bold text-slate-900 sm:text-2xl">
                {currentProducer.nombre}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
              <UserCheck className="size-3.5 text-[#0F4C5C]" />
              <span className="text-[11px] font-medium text-slate-500">
                Simular sesión como:
              </span>
              <Select
                value={currentProducer.id}
                onValueChange={(val) => {
                  if (val) onSelectProducer(val);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="h-6 border-0 bg-transparent px-1 text-xs font-semibold text-slate-800 shadow-none"
                >
                  <SelectValue>{currentProducer.nombre}</SelectValue>
                </SelectTrigger>
                <SelectContent
                  align="end"
                  alignItemWithTrigger={false}
                  className="min-w-[19rem]"
                >
                  {productores.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.nombre} (
                      {p.perfilOperativo === "integral" ? "Integral" : "Esp."})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Link
              href="/norpatagonia"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFE3E8] bg-white px-3 text-xs font-medium text-[#0F4C5C] transition-colors hover:bg-[#EBF4F6]"
            >
              <span>Ver en el directorio</span>
              <ExternalLink className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* Tarjeta de métricas privadas del mes (sin ranking público) */}
        <Card className="border-[#CFE3E8] bg-gradient-to-r from-[#0F4C5C] to-[#135E72] text-white shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-semibold text-white sm:text-lg">
                  Tus métricas privadas del mes
                </CardTitle>
                <CardDescription className="text-xs text-slate-200">
                  Información confidencial de tu perfil en Portal PAS y sitios
                  embebidos (ej. Municipalidad).
                </CardDescription>
              </div>
              <Badge className="border-white/20 bg-white/10 text-white hover:bg-white/15">
                <Lock className="mr-1 size-3" />
                Privado · Sin ranking público
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl bg-white/10 p-4 ring-1 ring-white/15">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-200">
                    Visitas a tu perfil
                  </p>
                  <p className="text-3xl font-bold tracking-tight text-white">
                    {currentProducer.visitasMes}
                  </p>
                  <p className="text-[11px] text-emerald-300">
                    Visualizaciones de ficha este mes
                  </p>
                </div>
                <div className="flex size-11 items-center justify-center rounded-xl bg-white/15">
                  <Eye className="size-5 text-white" />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-white/10 p-4 ring-1 ring-white/15">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-200">
                    Pedidos de cotización recibidos
                  </p>
                  <p className="text-3xl font-bold tracking-tight text-white">
                    {currentProducer.consultasMes}
                  </p>
                  <p className="text-[11px] text-emerald-300">
                    Consultas iniciadas hacia tu WhatsApp
                  </p>
                </div>
                <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/25 ring-1 ring-emerald-400/30">
                  <MessageSquareQuote className="size-5 text-emerald-200" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Formulario de autogestión */}
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Columna izquierda: Datos de contacto, foto y redes sociales */}
            <div className="space-y-6 lg:col-span-1">
              <Card className="border-slate-200 bg-white shadow-xs">
                <CardHeader>
                  <CardTitle className="text-base font-semibold text-slate-900">
                    Datos de contacto e imagen
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Mantené actualizados tu domicilio comercial y línea de
                    WhatsApp.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={fotoUrl || currentProducer.fotoUrl}
                      alt={currentProducer.nombre}
                      className="size-16 shrink-0 rounded-2xl border border-slate-200 bg-slate-50 object-cover"
                    />
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="foto-upload"
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Upload className="size-3.5" />
                        Subir foto
                      </Label>
                      <input
                        id="foto-upload"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="provincia-select"
                      className="text-xs font-medium"
                    >
                      Provincia
                    </Label>
                    <Select
                      value={provincia}
                      onValueChange={(val) => {
                        if (val === "Neuquén" || val === "Río Negro") {
                          setProvincia(val);
                          const locs = LOCALIDADES_POR_PROVINCIA[val];
                          if (
                            !locs.includes(
                              localidad as (typeof ZONAS_NORPATAGONIA)[number]
                            )
                          ) {
                            setLocalidad(locs[0]);
                          }
                          setSavedFeedback(false);
                        }
                      }}
                    >
                      <SelectTrigger
                        id="provincia-select"
                        className="h-9 w-full"
                      >
                        <SelectValue>{provincia}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {PROVINCIAS_NORPATAGONIA.map((p) => (
                          <SelectItem key={p} value={p}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="zona-select" className="text-xs font-medium">
                      Localidad principal de atención
                    </Label>
                    <Select
                      value={localidad}
                      onValueChange={(val) => {
                        if (val) {
                          setLocalidad(val);
                          setSavedFeedback(false);
                        }
                      }}
                    >
                      <SelectTrigger id="zona-select" className="h-9 w-full">
                        <SelectValue>{localidad}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {LOCALIDADES_POR_PROVINCIA[provincia].map((loc) => (
                          <SelectItem key={loc} value={loc}>
                            {loc}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="direccion" className="text-xs font-medium">
                      Dirección de oficina / atención
                    </Label>
                    <Input
                      id="direccion"
                      value={direccion}
                      onChange={(e) => {
                        setDireccion(e.target.value);
                        setSavedFeedback(false);
                      }}
                      placeholder="Av. Argentina 485, Of. B"
                      className="h-9"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="whatsapp" className="text-xs font-medium">
                      WhatsApp profesional (con código 549)
                    </Label>
                    <Input
                      id="whatsapp"
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(e.target.value);
                        setSavedFeedback(false);
                      }}
                      placeholder="5492994518230"
                      className="h-9 font-mono text-sm"
                    />
                    <p className="text-[11px] text-slate-500">
                      Enlace resultante:{" "}
                      <span className="font-mono text-emerald-700">
                        wa.me/
                        {formatWhatsAppNumber(whatsapp || "5492990000000")}
                      </span>
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 bg-white shadow-xs">
                <CardHeader>
                  <CardTitle className="text-base font-semibold text-slate-900">
                    Redes sociales y web
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Se muestran en tu ficha completa dentro del buscador.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="instagram"
                      className="flex items-center gap-1.5 text-xs font-medium"
                    >
                      <Globe className="size-3.5 text-pink-600" />
                      Instagram
                    </Label>
                    <Input
                      id="instagram"
                      value={instagram}
                      onChange={(e) => {
                        setInstagram(e.target.value);
                        setSavedFeedback(false);
                      }}
                      placeholder="@usuario.seguros"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="linkedin"
                      className="flex items-center gap-1.5 text-xs font-medium"
                    >
                      <Globe className="size-3.5 text-sky-700" />
                      LinkedIn
                    </Label>
                    <Input
                      id="linkedin"
                      value={linkedin}
                      onChange={(e) => {
                        setLinkedin(e.target.value);
                        setSavedFeedback(false);
                      }}
                      placeholder="https://linkedin.com/in/tu-perfil"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="sitioWeb"
                      className="flex items-center gap-1.5 text-xs font-medium"
                    >
                      <Globe className="size-3.5 text-[#0F4C5C]" />
                      Sitio web
                    </Label>
                    <Input
                      id="sitioWeb"
                      value={sitioWeb}
                      onChange={(e) => {
                        setSitioWeb(e.target.value);
                        setSavedFeedback(false);
                      }}
                      placeholder="https://tuestudio.com.ar"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="email"
                      className="flex items-center gap-1.5 text-xs font-medium"
                    >
                      <Mail className="size-3.5 text-emerald-600" />
                      Email profesional
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setSavedFeedback(false);
                      }}
                      placeholder="contacto@tuestudio.com.ar"
                      className="h-9 text-xs"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Columna derecha: Perfil operativo, Ramos y Compañías */}
            <div className="space-y-6 lg:col-span-2">
              {/* Perfil Operativo */}
              <Card className="border-slate-200 bg-white shadow-xs">
                <CardHeader>
                  <CardTitle className="text-base font-semibold text-slate-900">
                    Perfil operativo y visibilidad en búsquedas
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Definí cómo operás tu cartera frente a clientes que buscan en
                    el directorio.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPerfilOperativo("integral");
                        setSavedFeedback(false);
                      }}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        perfilOperativo === "integral"
                          ? "border-[#0F4C5C] bg-[#EBF4F6]/80 ring-2 ring-[#0F4C5C]/15"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">
                          Productor Integral
                        </span>
                        <span
                          className={`size-3 rounded-full ${
                            perfilOperativo === "integral"
                              ? "bg-[#0F4C5C]"
                              : "bg-slate-200"
                          }`}
                        />
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        Aparecés en todos los ramos generales y comerciales que
                        tengas tildados debajo.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPerfilOperativo("especialista");
                        setSavedFeedback(false);
                      }}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        perfilOperativo === "especialista"
                          ? "border-amber-600 bg-amber-50/70 ring-2 ring-amber-500/15"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">
                          Especialista
                        </span>
                        <span
                          className={`size-3 rounded-full ${
                            perfilOperativo === "especialista"
                              ? "bg-amber-600"
                              : "bg-slate-200"
                          }`}
                        />
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        Solo aparecés cuando el cliente busca específicamente
                        tus ramos de nicho (ej. Vida y Retiro, o RC y Caución).
                      </p>
                    </button>
                  </div>

                  <Separator />

                  {/* Ramos (catálogo cerrado de 10) */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          Ramos habilitados ({ramos.length} /{" "}
                          {RAMOS_OFICIALES.length})
                        </h3>
                        <p className="text-xs text-slate-500">
                          Catálogo oficial unificado de 10 ramos.
                        </p>
                      </div>
                      {perfilOperativo === "integral" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => {
                            setRamos([...RAMOS_OFICIALES]);
                            setSavedFeedback(false);
                          }}
                        >
                          Seleccionar los 10 ramos
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {RAMOS_OFICIALES.map((ramo) => {
                        const checked = ramos.includes(ramo);
                        return (
                          <label
                            key={ramo}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                              checked
                                ? "border-[#CFE3E8] bg-[#EBF4F6]/60 text-[#0F4C5C]"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => toggleRamo(ramo)}
                            />
                            <span>{ramo}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <Separator />

                  {/* Compañías aseguradoras (catálogo cerrado de 14) */}
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Compañías aseguradoras ({companias.length} /{" "}
                        {COMPANIAS_CATALOGO.length})
                      </h3>
                      <p className="text-xs text-slate-500">
                        Tildá las aseguradoras con las que emitís pólizas.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                      {COMPANIAS_CATALOGO.map((comp) => {
                        const checked = companias.includes(comp);
                        return (
                          <label
                            key={comp}
                            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                              checked
                                ? "border-emerald-200 bg-emerald-50/60 text-emerald-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => toggleCompania(comp)}
                            />
                            <span className="truncate">{comp}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Cursos y capacitaciones */}
              <Card className="border-slate-200 bg-white shadow-xs">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                    <Award className="size-4 text-emerald-600" />
                    Cursos y capacitaciones continuas
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Agregá programas de capacitación PCC SSN, diplomaturas o
                    especializaciones técnicas visibles en tu ficha.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      value={nuevoCurso}
                      onChange={(e) => setNuevoCurso(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCurso();
                        }
                      }}
                      placeholder="Ej: Diplomatura en Seguros Energéticos Vaca Muerta 2026"
                      className="h-9"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddCurso}
                      className="border-[#CFE3E8] text-[#0F4C5C] hover:bg-[#EBF4F6]"
                    >
                      <Plus className="size-4" />
                      Agregar
                    </Button>
                  </div>

                  {cursos.length > 0 ? (
                    <ul className="space-y-2">
                      {cursos.map((curso, idx) => (
                        <li
                          key={`${curso}-${idx}`}
                          className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-700"
                        >
                          <span>{curso}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCurso(idx)}
                            aria-label="Eliminar capacitación"
                            className="rounded p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Todavía no cargaste cursos.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Barra de guardado */}
              <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
                <div className="flex items-center gap-2 text-xs">
                  {savedFeedback ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                      <CheckCircle2 className="size-4" />
                      Cambios guardados y publicados en el directorio en tiempo
                      real.
                    </span>
                  ) : (
                    <span className="text-slate-500">
                      Los cambios se reflejan al instante en{" "}
                      <strong>/norpatagonia</strong> y{" "}
                      <strong>/demo-muni</strong>.
                    </span>
                  )}
                </div>

                <Button
                  type="submit"
                  className="bg-[#0F4C5C] px-5 text-white hover:bg-[#0B3A47]"
                >
                  <Save className="size-4" />
                  Guardar cambios
                </Button>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

export default function MiPerfilPage() {
  const { productores, updateProductor, resetCounter } = usePortal();
  const [selectedId, setSelectedId] = useState<string>("pas-01");

  const currentProducer = useMemo(
    () => productores.find((p) => p.id === selectedId) ?? productores[0],
    [productores, selectedId]
  );

  if (!currentProducer) return null;

  return (
    <ProfileEditor
      key={`${currentProducer.id}-${resetCounter}`}
      currentProducer={currentProducer}
      productores={productores}
      onSelectProducer={setSelectedId}
      onSaveProducer={updateProductor}
    />
  );
}
