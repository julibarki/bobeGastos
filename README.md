# Gastos de la Bobe

App web para llevar los gastos de la Bobe. Se carga cada gasto en pesos con su categoría y un detalle, y la app lo convierte al **dólar oficial compra del Banco Nación** del día del gasto. Después lo divide a la mitad: la mitad es lo que le corresponde pagar a la hermana que vive en Canadá. También se registran sus pagos (en USD) para tener siempre el saldo pendiente.

Está pensada para usar desde el celular (Android): se abre el link y se agrega a la pantalla de inicio.

## Qué hace

- **Inicio:** muestra el saldo pendiente total y los gastos y pagos del mes, con un botón para mandar el resumen por WhatsApp.
- **Historial:** tiene todos los meses, con los totales en pesos y en USD, y un buscador.
- **Métricas:**
  - Responde si se está gastando más en la Bobe, comparando los últimos 3 meses contra los 3 anteriores en USD, para que no influya la inflación.
  - Muestra el gasto mes a mes en $, en USD o solo la mitad, la torta por categoría y la cuenta con la hermana.
  - Incluye la evolución del dólar que se usó.
- **Formulario de gasto:**
  - Se carga el monto, la categoría, el detalle (con sugerencias) y la fecha, con botones de Hoy y Ayer.
  - El dólar se completa solo, y se puede cargar a mano si hace falta.
- **Pagos de la hermana:** se cargan en USD. Tiene un botón "Saldar todo".

## Cómo está hecha

`index.html` es la app completa: un solo HTML, sin dependencias. Detecta sola dónde está corriendo:

| Forma | Para qué | Datos | Dólar |
|---|---|---|---|
| **GitHub Pages + Supabase** (la recomendada) | Link propio; tu mamá entra con link + PIN, sin cuenta | Supabase (tablas `gastos` y `pagos`, cerradas; acceso solo por funciones con PIN) | El navegador lo trae de dolarapi.com (hoy) y argentinadatos.com (días anteriores) |
| Google Apps Script | Alternativa con link + PIN, sin cuenta | Planilla de Google | El servidor de Google lo trae |
| Artifact de Claude | Dentro de Claude, con cuenta | Base del artifact | Una tarea programada diaria |
| Prueba local | Abrir el archivo en el navegador | Queda en el navegador | Fijo de ejemplo |

| Archivo | Qué es |
|---|---|
| `index.html`, `manifest.webmanifest`, `icons/` | La app, instalable en Android |
| `supabase/schema.sql` | La base de datos: tablas, PIN (hash) y funciones `app_*` |
| `apps-script/Code.gs` | El servidor de la alternativa con Google |
| `tests/` | La prueba de humo (`bash tests/run.sh`) con servidores falsos de Supabase, Google y Claude |
| `docs/` | Las guías de instalación |

Guías:
- [Publicar con GitHub Pages + Supabase](docs/publicar-con-github-y-supabase.md)
- [Alternativa con Google Apps Script](docs/instalar-con-google-apps-script.md)

### Datos (versión artifact; en Google son las mismas columnas en la planilla)

- `gastos/{id}`: `fecha` (AAAA-MM-DD), `monto` (ARS), `categoria`, `descripcion`, `dolar` (compra usada), `fechaDolar`, `totalUsd`, `tiaUsd` (la mitad), `guardado`.
- `pagos/{id}`: `fecha`, `usd`, `nota`, `guardado`.
- `rates/{AAAA-MM-DD}`: `fecha`, `compra`, `venta`, `fuente`. Solo la escribe la dueña o el dueño del artifact (la tarea programada).

Cada gasto guarda el dólar con el que se calculó, así que el saldo no cambia aunque después cambie la cotización. Si un día no hubo cotización (fin de semana o feriado), se usa la del último día hábil anterior.

### Acceso

- **Supabase:**
  - Quien tenga el link y el PIN.
  - La clave pública de la app no da acceso a las tablas: solo a las funciones `app_*`, y cada una controla el PIN contra un hash.
  - Después de 20 PIN equivocados en 15 minutos, se bloquea.
- **Google:** quien tenga el link y el PIN (`var PIN` en `Code.gs`).
- **Artifact:** una cuenta de Claude invitada como Editor.

## Cómo hacer cambios y sacar una versión nueva

1. Hacé el cambio en `index.html` (y en `supabase/schema.sql` o `apps-script/Code.gs` si cambia el servidor).
2. Subí la versión en `const VERSION='x.y.z'`, dentro de `index.html`. Usá:
   - **x** para un cambio grande o que cambia los datos guardados.
   - **y** para una función nueva.
   - **z** para un arreglo.
3. Anotá el cambio en `CHANGELOG.md`.
4. Corré la prueba: `bash tests/run.sh`. Abre la app con una base de datos falsa, carga un gasto y un pago, y deja capturas en `tests/out/`.
5. Hacé un commit en `main` con un mensaje como "Versión X.Y.Z: ...". Si querés marcarla en GitHub, creá un Release con el tag `vX.Y.Z` desde la página del repositorio.
6. Con GitHub Pages, el push a `main` ya publica la versión nueva en uno o dos minutos. Si cambió `supabase/schema.sql`, volvé a correrlo en Supabase con tu PIN.
   Para la alternativa de Google, pegá los archivos y hacé **Nueva versión**.

Si cambiás la forma de los datos guardados, la versión nueva tiene que seguir leyendo los gastos y pagos que ya existen.
