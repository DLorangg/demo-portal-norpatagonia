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

export const ZONAS_NORPATAGONIA = [
  "Neuquén Capital",
  "Parque Industrial",
  "Plottier",
  "Centenario",
  "Cipolletti",
] as const;

export type Zona = (typeof ZONAS_NORPATAGONIA)[number];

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
  zona: Zona | string;
  perfilOperativo: PerfilOperativo;
  ramos: Ramo[];
  companias: Compania[];
  cursos: string[];
  fotoUrl: string;
  activo: boolean;
  visitasMes: number;
  consultasMes: number;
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
