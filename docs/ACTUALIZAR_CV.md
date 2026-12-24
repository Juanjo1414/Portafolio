# Cómo actualizar tu CV y el contenido de JuanjoOS

En JuanjoOS **nunca necesitas tocar componentes React ni código TypeScript** para cambiar tu experiencia, proyectos, habilidades o certificaciones. Todo vive en la carpeta `content/` y al compilar se actualiza automáticamente en la web, en `/cv`, en el PDF y en el asistente IA.

## Los 5 pasos para actualizar tu CV

### 1. Edita el archivo JSON correspondiente en `content/`

| Qué quieres cambiar                                                              | Archivo                       |
| -------------------------------------------------------------------------------- | ----------------------------- |
| Nombre, titular, resumen, foto, correo, LinkedIn, áreas de enfoque o modo de PDF | `content/profile.json`        |
| Proyectos, orden, destacados, tecnologías, capturas y enlaces                    | `content/projects.json`       |
| Experiencia laboral, fellowships o becas                                         | `content/experience.json`     |
| Estudios universitarios y formación formal                                       | `content/education.json`      |
| Grupos de habilidades técnicas                                                   | `content/skills.json`         |
| Certificaciones, cursos y reconocimientos                                        | `content/certifications.json` |
| Preguntas frecuentes del sitio (Ayuda y Asistente IA)                            | `content/site-guide.json`     |

> **Autocompletado en VS Code:** cada archivo declara `"$schema": "./schemas/..."` en su primera línea, así que VS Code te sugiere campos y te subraya cualquier error en tiempo real. **No edites manualmente los archivos dentro de `content/schemas/`.**

### 2. Agrega tus imágenes (si añadiste un proyecto o foto nueva)

- **Foto de perfil:** guárdala en `public/images/` en `.webp`, cuadrada y de unos 400 × 400 px, y actualiza `"photo"` en `content/profile.json`.
- **Imágenes de proyectos:** créalas en `public/projects/<slug>/cover.webp` (1280 × 800 px; capturas adicionales en `gallery`) y referencia esas rutas empezando por `/` (por ejemplo, `"/projects/ascua/cover.webp"`).

### 3. Valida los datos antes de previsualizar

```powershell
pnpm content:validate
```

El validador verifica:

- Que el JSON esté bien formado y cumpla el esquema Zod (correos, URLs, fechas `AAAA-MM` o solo `AAAA`, `endDate >= startDate`, slugs únicos).
- Que todas las imágenes referenciadas existan en `public/`.
- Qué marcadores `TODO(juan)` siguen pendientes y qué textos no tienen versión en inglés.

> **Dos idiomas:** la hoja de vida se lee en español (`/cv`) y en inglés (`/cv?lang=en`), y hay un PDF de cada una. Escribe siempre `"es"` y `"en"`. Los nombres propios, como `"Docker"`, pueden ir como texto simple. El CI rechaza textos sin traducir.

### 4. Revisa el resultado en local

```powershell
pnpm dev
```

Abre `http://localhost:3000/?skip=1`, `/cv` y `/cv?lang=en` para comprobar que los textos, fechas e imágenes se vean exactamente como quieres.

### 5. Haz commit en `dev/Juanjo` y abre PR a `main`

```powershell
git checkout dev/Juanjo
git add content/ public/
git commit -m "content: actualiza los proyectos y la hoja de vida"
git push origin dev/Juanjo
```

Cuando el CI termine en verde, abre un Pull Request desde `dev/Juanjo` hacia `main` y fusiónalo con **Merge commit** (no squash).

## El PDF que se descarga

Se genera en español y en inglés con **formato ATS**, el que leen bien los sistemas automáticos de selección: una sola columna, títulos de sección habituales, texto seleccionable y sin tablas ni imágenes. No hay que editarlo: cambia el contenido y ejecuta `pnpm cv:pdf` para verlo en `public/cv/`.

- Las **palabras clave** que buscan esos sistemas están en `"specialties"`, dentro de `content/profile.json`. Pon solo temas que puedas defender en una entrevista.
- Los proyectos que salen en el PDF son los que tienen `"featured": true`.

## ¿Prefieres usar un PDF diseñado a mano?

Por defecto `content/profile.json` usa `"cvPdf": { "mode": "auto" }` para generar el PDF automáticamente a partir del contenido. Si algún día prefieres subir tu propio archivo PDF:

1. Guarda el PDF en `public/cv/mi-cv.pdf`.
2. Cambia `"cvPdf"` en `content/profile.json` a:
   ```json
   "cvPdf": {
     "mode": "manual",
     "path": "/cv/mi-cv.pdf"
   }
   ```
3. Ejecuta `pnpm content:validate` para confirmar que la ruta existe.
