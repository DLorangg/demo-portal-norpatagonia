export const RAMOS_OFICIALES = [
  "Responsabilidad Civil",
  "Riesgos del Trabajo (ART)",
  "Accidentes Personales",
  "Caución",
  "Vida",
  "Retiro",
  "Incendio / Integral de Comercio",
  "Automotores",
  "Hogar",
  "Asistencia al Viajero",
] as const;

export type Ramo = (typeof RAMOS_OFICIALES)[number];

export const COMPANIAS_CATALOGO = [
  "Sancor Seguros",
  "La Segunda",
  "Federación Patronal",
  "San Cristóbal",
  "Seguros Rivadavia",
  "Mercantil Andina",
  "Zurich",
  "Allianz",
  "Nación Seguros",
  "Prevención ART",
  "Experta ART",
  "Galeno Seguros",
  "Swiss Medical Seguros",
  "Mapfre",
] as const;

export type Compania = (typeof COMPANIAS_CATALOGO)[number];

export const PROVINCIAS_NORPATAGONIA = ["Neuquén", "Río Negro"] as const;

export type Provincia = (typeof PROVINCIAS_NORPATAGONIA)[number];

export const ZONAS_NORPATAGONIA = [
  "Neuquén Capital",
  "Parque Industrial",
  "Plottier",
  "Centenario",
  "Cipolletti",
] as const;

export type Zona = (typeof ZONAS_NORPATAGONIA)[number];
export type Localidad = Zona;

export const LOCALIDADES_POR_PROVINCIA: Record<Provincia, readonly Localidad[]> = {
  Neuquén: ["Neuquén Capital", "Parque Industrial", "Plottier", "Centenario"],
  "Río Negro": ["Cipolletti"],
};

export type Genero = "Femenino" | "Masculino" | "Otro";

export type PerfilOperativo = "integral" | "especialista";

export type TipoCliente = "Empresa" | "Comercio" | "Particular";

export interface Organizacion {
  id: string;
  nombre: string;
  slug: string;
  colorPrimario: string;
  logoUrl: string;
  jurisdiccion: string;
  subtitulo: string;
  totalMatriculadosSimulado: number;
}

export interface Productor {
  id: string;
  orgId: string;
  nombre: string;
  matriculaSSN: string;
  genero: Genero;
  whatsapp: string;
  direccion: string;
  provincia: Provincia;
  localidad: Localidad | string;
  zona: Zona | string;
  lat: number;
  lng: number;
  perfilOperativo: PerfilOperativo;
  ramos: Ramo[];
  companias: Compania[];
  cursos: string[];
  fotoUrl: string;
  activo: boolean;
  visitasMes: number;
  consultasMes: number;
  instagram?: string;
  linkedin?: string;
  sitioWeb?: string;
  email?: string;
}

export interface ConsultaCotizacion {
  id: string;
  orgId: string;
  productorId: string;
  productorNombre: string;
  ramo: Ramo;
  tipoCliente: TipoCliente;
  comentario: string;
  origen: "portal" | "embed-muni";
  createdAt: string;
}
