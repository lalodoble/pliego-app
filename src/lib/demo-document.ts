import { nanoid } from "nanoid";
import type { EditorialDocument, Frame } from "./types";
import { DEFAULT_THEMES, DEFAULT_TOKENS } from "./document-defaults";

function id() {
  return nanoid(10);
}

export function createDemoDocument(): EditorialDocument {
  const layerContent = id();
  const layerImages = id();
  const layerGuides = id();

  const masterId = id();
  const page1 = id();
  const page2 = id();
  const page3 = id();

  const swatchInk = id();
  const swatchPaper = id();
  const swatchAccent = id();
  const swatchMute = id();
  const swatchRule = id();

  const paraBody = id();
  const paraHeadline = id();
  const paraDeck = id();
  const paraCaption = id();
  const paraFolio = id();

  const objImage = id();
  const objRule = id();
  const objAccent = id();

  const masterFolioL = id();
  const masterFolioR = id();
  const masterHeader = id();

  const fHeadline = id();
  const fDeck = id();
  const fBody = id();
  const fImage = id();
  const fCaption = id();
  const fAccent = id();
  const fRule = id();
  const fPull = id();
  const fBody2 = id();
  const fImage2 = id();
  const fTitle2 = id();
  const fBody3 = id();
  const fImage3 = id();
  const fSidebar = id();

  const frames: Record<string, Frame> = {
    [masterHeader]: {
      id: masterHeader,
      type: "text",
      name: "Cabecera maestro",
      x: 20,
      y: 12,
      width: 170,
      height: 8,
      rotation: 0,
      opacity: 1,
      locked: true,
      visible: true,
      layerId: layerGuides,
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      paragraphStyleId: paraFolio,
      content: "PLIEGO  ·  REVISTA EDITORIAL",
      fromMaster: true,
    },
    [masterFolioL]: {
      id: masterFolioL,
      type: "text",
      name: "Folio izq.",
      x: 20,
      y: 280,
      width: 40,
      height: 6,
      rotation: 0,
      opacity: 1,
      locked: true,
      visible: true,
      layerId: layerGuides,
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      paragraphStyleId: paraFolio,
      content: "—",
      fromMaster: true,
    },
    [masterFolioR]: {
      id: masterFolioR,
      type: "text",
      name: "Folio der.",
      x: 150,
      y: 280,
      width: 40,
      height: 6,
      rotation: 0,
      opacity: 1,
      locked: true,
      visible: true,
      layerId: layerGuides,
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      paragraphStyleId: paraFolio,
      content: "—",
      fromMaster: true,
    },
    [fHeadline]: {
      id: fHeadline,
      type: "text",
      name: "Titular portada",
      x: 20,
      y: 36,
      width: 170,
      height: 42,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerContent,
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      paragraphStyleId: paraHeadline,
      content: "La tipografía\ncomo paisaje",
    },
    [fDeck]: {
      id: fDeck,
      type: "text",
      name: "Bajada",
      x: 20,
      y: 82,
      width: 110,
      height: 22,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerContent,
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      paragraphStyleId: paraDeck,
      content:
        "Un ensayo visual sobre grillas, contraste y el ritmo de la página impresa — ahora en la web.",
    },
    [fAccent]: {
      id: fAccent,
      type: "rect",
      name: "Bloque acento",
      x: 140,
      y: 82,
      width: 50,
      height: 50,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerContent,
      objectStyleId: objAccent,
    },
    [fImage]: {
      id: fImage,
      type: "image",
      name: "Foto principal",
      x: 20,
      y: 118,
      width: 170,
      height: 95,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerImages,
      objectStyleId: objImage,
      src: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1600&q=80",
      objectFit: "cover",
    },
    [fCaption]: {
      id: fCaption,
      type: "text",
      name: "Pie de foto",
      x: 20,
      y: 216,
      width: 170,
      height: 10,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerContent,
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      paragraphStyleId: paraCaption,
      content: "Biblioteca / archivo tipográfico. Foto de referencia editorial.",
    },
    [fBody]: {
      id: fBody,
      type: "text",
      name: "Cuerpo p1",
      x: 20,
      y: 230,
      width: 82,
      height: 42,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerContent,
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      paragraphStyleId: paraBody,
      content:
        "La grilla no es una jaula: es una partitura. Columnas, medianiles y márgenes definen el tempo. Cada marco de texto hereda un estilo de párrafo reutilizable.",
    },
    [fRule]: {
      id: fRule,
      type: "rect",
      name: "Filete",
      x: 108,
      y: 230,
      width: 0.4,
      height: 42,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerContent,
      objectStyleId: objRule,
    },
    [fPull]: {
      id: fPull,
      type: "text",
      name: "Cita destacada",
      x: 114,
      y: 230,
      width: 76,
      height: 42,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerContent,
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      paragraphStyleId: paraDeck,
      content: "“Diseñar es editar el silencio entre las formas.”",
    },
    [fTitle2]: {
      id: fTitle2,
      type: "text",
      name: "Titular p2",
      x: 20,
      y: 28,
      width: 170,
      height: 24,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerContent,
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      paragraphStyleId: paraHeadline,
      content: "Estilos que viajan",
    },
    [fBody2]: {
      id: fBody2,
      type: "text",
      name: "Cuerpo p2",
      x: 20,
      y: 58,
      width: 82,
      height: 200,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerContent,
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      paragraphStyleId: paraBody,
      content:
        "Aplicá estilos de párrafo, carácter y objeto a cualquier marco. Cambiá el cuerpo una vez y actualizá todo el documento.\n\nLas páginas maestras llevan folios y cabeceras. Las capas ordenan imágenes, texto y elementos de guía.\n\nArrastrá, redimensioná y alineá sobre la grilla de columnas. Subí fotos desde tu disco y movélas libremente.",
    },
    [fImage2]: {
      id: fImage2,
      type: "image",
      name: "Foto p2",
      x: 110,
      y: 58,
      width: 80,
      height: 110,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerImages,
      fill: "#D8D2C8",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      objectStyleId: objImage,
      src: "https://images.unsplash.com/photo-1457369804613-52c61a468e27?w=1200&q=80",
      objectFit: "cover",
    },
    [fSidebar]: {
      id: fSidebar,
      type: "text",
      name: "Recuadro",
      x: 110,
      y: 178,
      width: 80,
      height: 80,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerContent,
      fill: "#F0EBE3",
      stroke: "#2F5D50",
      strokeWidth: 0.35,
      cornerRadius: 0,
      paragraphStyleId: paraCaption,
      content:
        "NOTA DE PRODUCCIÓN\n\nFormato A4 · 3 columnas · márgenes 20 mm · baseline 12 pt.",
    },
    [fBody3]: {
      id: fBody3,
      type: "text",
      name: "Cuerpo p3",
      x: 20,
      y: 28,
      width: 170,
      height: 40,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerContent,
      fill: "transparent",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      paragraphStyleId: paraBody,
      content:
        "Tercera página lista para producir. Sumá marcos de texto, formas e imágenes con las herramientas de la barra izquierda.",
    },
    [fImage3]: {
      id: fImage3,
      type: "image",
      name: "Foto p3",
      x: 20,
      y: 78,
      width: 170,
      height: 180,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      layerId: layerImages,
      fill: "#D8D2C8",
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
      objectStyleId: objImage,
      src: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1600&q=80",
      objectFit: "cover",
    },
  };

  return {
    id: id(),
    name: "Revista Pliego — N°01",
    pageWidth: 210,
    pageHeight: 297,
    grid: {
      columns: 3,
      gutter: 5,
      marginTop: 20,
      marginRight: 20,
      marginBottom: 20,
      marginLeft: 20,
      baselineIncrement: 12,
      showColumnGuides: true,
      showMargins: true,
      showBaseline: false,
      showRulers: true,
    },
    layers: [
      {
        id: layerImages,
        name: "Imágenes",
        visible: true,
        locked: false,
        order: 0,
      },
      {
        id: layerContent,
        name: "Contenido",
        visible: true,
        locked: false,
        order: 1,
      },
      {
        id: layerGuides,
        name: "Maestro / guías",
        visible: true,
        locked: false,
        order: 2,
      },
    ],
    masters: [
      {
        id: masterId,
        name: "A — Folio",
        frameIds: [masterHeader, masterFolioL, masterFolioR],
      },
    ],
    pages: [
      {
        id: page1,
        name: "Portada",
        masterId,
        frameIds: [
          fHeadline,
          fDeck,
          fAccent,
          fImage,
          fCaption,
          fBody,
          fRule,
          fPull,
        ],
      },
      {
        id: page2,
        name: "Ensayo",
        masterId,
        frameIds: [fTitle2, fBody2, fImage2, fSidebar],
      },
      {
        id: page3,
        name: "Galería",
        masterId,
        frameIds: [fBody3, fImage3],
      },
    ],
    frames,
    paragraphStyles: [
      {
        id: paraHeadline,
        name: "Titular",
        fontFamily: "Newsreader",
        fontSize: 42,
        fontWeight: 600,
        lineHeight: 1.05,
        letterSpacing: -0.02,
        textAlign: "left",
        color: { token: "ink" },
        spaceAfter: 8,
      },
      {
        id: paraDeck,
        name: "Bajada",
        fontFamily: "Newsreader",
        fontSize: 14,
        fontWeight: 400,
        lineHeight: 1.35,
        letterSpacing: 0,
        textAlign: "left",
        color: { token: "mute" },
        spaceAfter: 6,
      },
      {
        id: paraBody,
        name: "Cuerpo",
        fontFamily: "Source Serif 4",
        fontSize: 10,
        fontWeight: 400,
        lineHeight: 1.45,
        letterSpacing: 0,
        textAlign: "justify",
        color: { token: "ink" },
        spaceAfter: 8,
      },
      {
        id: paraCaption,
        name: "Pie / nota",
        fontFamily: "IBM Plex Sans",
        fontSize: 8,
        fontWeight: 400,
        lineHeight: 1.35,
        letterSpacing: 0.02,
        textAlign: "left",
        color: { swatchId: swatchMute },
        spaceAfter: 4,
      },
      {
        id: paraFolio,
        name: "Folio",
        fontFamily: "IBM Plex Sans",
        fontSize: 7,
        fontWeight: 500,
        lineHeight: 1.2,
        letterSpacing: 0.12,
        textAlign: "left",
        color: { swatchId: swatchMute },
        spaceAfter: 0,
      },
    ],
    characterStyles: [
      {
        id: id(),
        name: "Énfasis",
        italic: true,
        color: { swatchId: swatchAccent },
      },
      {
        id: id(),
        name: "Negrita inline",
        fontWeight: 700,
      },
    ],
    objectStyles: [
      {
        id: objImage,
        name: "Foto full-bleed parcial",
        fill: { swatchId: swatchRule },
        stroke: "transparent",
        strokeWidth: 0,
        opacity: 1,
        cornerRadius: 0,
      },
      {
        id: objRule,
        name: "Filete fino",
        fill: { swatchId: swatchMute },
        stroke: "transparent",
        strokeWidth: 0,
        opacity: 1,
        cornerRadius: 0,
      },
      {
        id: objAccent,
        name: "Bloque acento",
        fill: { swatchId: swatchAccent },
        stroke: "transparent",
        strokeWidth: 0,
        opacity: 1,
        cornerRadius: 0,
      },
    ],
    swatches: [
      { id: swatchInk, name: "Tinta", hex: "#1A2228" },
      { id: swatchPaper, name: "Papel", hex: "#F7F3EC" },
      { id: swatchAccent, name: "Bosque", hex: "#2F5D50" },
      { id: swatchMute, name: "Piedra", hex: "#8A8478" },
      { id: swatchRule, name: "Filete", hex: "#C4BDB2" },
      { id: id(), name: "Óxido", hex: "#A65D3F" },
      { id: id(), name: "Cielo", hex: "#6B8FA3" },
    ],
    tokens: DEFAULT_TOKENS.map((t) => ({
      ...t,
      value:
        t.id === "ink"
          ? swatchInk
          : t.id === "paper"
            ? swatchPaper
            : t.id === "accent"
              ? swatchAccent
              : t.id === "mute"
                ? swatchMute
                : t.value,
    })),
    themes: DEFAULT_THEMES.map((t) => ({ ...t })),
    activeThemeId: "editorial",
  };
}

export function createBlankDocument(
  name = "Documento sin título",
  width = 210,
  height = 297,
): EditorialDocument {
  const layerId = id();
  const pageId = id();
  const masterId = id();
  const paraBody = id();
  const paraHeadline = id();
  const objDefault = id();

  const swatchInk = id();
  const swatchPaper = id();
  const swatchAccent = id();

  return {
    id: id(),
    name,
    pageWidth: width,
    pageHeight: height,
    grid: {
      columns: 3,
      gutter: 5,
      marginTop: 20,
      marginRight: 20,
      marginBottom: 20,
      marginLeft: 20,
      baselineIncrement: 12,
      showColumnGuides: true,
      showMargins: true,
      showBaseline: false,
      showRulers: true,
    },
    layers: [
      {
        id: layerId,
        name: "Capa 1",
        visible: true,
        locked: false,
        order: 0,
      },
    ],
    masters: [{ id: masterId, name: "A — Vacío", frameIds: [] }],
    pages: [{ id: pageId, name: "Página 1", masterId, frameIds: [] }],
    frames: {},
    paragraphStyles: [
      {
        id: paraHeadline,
        name: "Titular",
        fontFamily: "Newsreader",
        fontSize: 28,
        fontWeight: 600,
        lineHeight: 1.1,
        letterSpacing: -0.01,
        textAlign: "left",
        color: { token: "ink" },
        spaceAfter: 8,
      },
      {
        id: paraBody,
        name: "Cuerpo",
        fontFamily: "Source Serif 4",
        fontSize: 10,
        fontWeight: 400,
        lineHeight: 1.45,
        letterSpacing: 0,
        textAlign: "justify",
        color: { token: "ink" },
        spaceAfter: 8,
      },
    ],
    characterStyles: [],
    objectStyles: [
      {
        id: objDefault,
        name: "Marco básico",
        fill: { swatchId: swatchPaper },
        stroke: { token: "ink" },
        strokeWidth: 0.25,
        opacity: 1,
        cornerRadius: 0,
      },
    ],
    swatches: [
      { id: swatchInk, name: "Tinta", hex: "#1A2228" },
      { id: swatchPaper, name: "Papel", hex: "#F7F3EC" },
      { id: swatchAccent, name: "Bosque", hex: "#2F5D50" },
    ],
    tokens: DEFAULT_TOKENS.map((t) => ({
      ...t,
      value:
        t.id === "ink"
          ? swatchInk
          : t.id === "paper"
            ? swatchPaper
            : t.id === "accent"
              ? swatchAccent
              : t.value,
    })),
    themes: DEFAULT_THEMES.map((t) => ({ ...t })),
    activeThemeId: "editorial",
  };
}
