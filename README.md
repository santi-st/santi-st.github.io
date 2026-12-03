# Web personal · Santiago Miró

Sitio estático (HTML + CSS + JS, sin build ni dependencias) pensado para GitHub Pages.

## Estructura

```
index.html              # toda la página (una sola, con anclas)
assets/css/styles.css   # tokens de diseño (oscuro/claro) y layout responsive
assets/js/main.js       # tema, menú mobile, link activo, terminal animada, copiar email
assets/img/             # favicon, placeholder de foto, imagen para redes (OG)
assets/cv/              # (crear) PDF del CV
```

## Verlo local

```bash
python3 -m http.server 8080   # y abrir http://localhost:8080
```

## Publicar en GitHub Pages

1. Crear el repo `santi-st.github.io` (público).
2. Subir el contenido de esta carpeta a la rama `main`.
3. Settings → Pages → Source: "Deploy from a branch", `main` / root.
4. Queda en https://santi-st.github.io/

## Antes de publicar

Buscar `TODO` y `class="todo"` en `index.html`: son los datos a completar (ver `PENDIENTES.md`).
