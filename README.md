# Pliego

Editor editorial web inspirado en InDesign: documentos multipágina, páginas maestras, grillas de columnas y baseline, estilos de párrafo/carácter/objeto, muestras de color, capas, marcos de texto e imagen, y persistencia local.

## Desarrollo

```bash
npm install
npm run dev
```

- Landing: [http://localhost:3000](http://localhost:3000)
- Estudio: [http://localhost:3000/editor](http://localhost:3000/editor)

## Capacidades

- **Páginas**: crear, duplicar, renombrar, borrar; aplicar página maestra
- **Herramientas**: seleccionar, mano, texto, imagen, rectángulo, elipse, línea
- **Transformación**: mover, redimensionar, atajos de flechas, zoom
- **Estilos**: párrafo, carácter y objeto reutilizables
- **Grilla**: columnas, medianil, márgenes, baseline
- **Capas** y **muestras de color**
- **Fotos**: subir archivo o pegar URL
- **Guardar/abrir** JSON del documento; auto-guardado en `localStorage`

## Atajos

| Tecla | Acción |
|-------|--------|
| V / H / T / I / R / E / L | Herramientas |
| ⌘/Ctrl Z · Y | Deshacer / rehacer |
| ⌘/Ctrl D | Duplicar |
| Del | Borrar |
| Flechas (+ Shift) | Empujar 1 mm / 5 mm |
| ⌘/Ctrl + rueda | Zoom |
