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

| Parte | Dónde |
|---|---|
| La app (un solo HTML, sin dependencias) | `app/index.html` |
| Dónde corre | Un Artifact de Claude con base de datos online compartida (`claude.use("db")`) |
| Datos | Colecciones `gastos`, `pagos` y `rates` en la base del artifact |
| Dólar del día | Una tarea programada de Claude que corre de lunes a viernes a las 10:47 (hora de Buenos Aires). Lee [dolarapi.com](https://dolarapi.com) (hoy) y [argentinadatos.com](https://argentinadatos.com) (días anteriores), y guarda un documento por día en `rates` |
| Alternativa sin Claude | `apps-script/`: la misma app sobre Google Apps Script + Google Sheets. Ver `docs/instalar-con-google-apps-script.md` |

### Datos

- `gastos/{id}`: `fecha` (AAAA-MM-DD), `monto` (ARS), `categoria`, `descripcion`, `dolar` (compra usada), `fechaDolar`, `totalUsd`, `tiaUsd` (la mitad), `guardado`.
- `pagos/{id}`: `fecha`, `usd`, `nota`, `guardado`.
- `rates/{AAAA-MM-DD}`: `fecha`, `compra`, `venta`, `fuente`. Solo la escribe la dueña o el dueño del artifact (la tarea programada).

Cada gasto guarda el dólar con el que se calculó, así que el saldo no cambia aunque después cambie la cotización. Si un día no hubo cotización (fin de semana o feriado), se usa la del último día hábil anterior.

### Permisos

- Para ver los datos hay que iniciar sesión en Claude y estar invitado al artifact.
- Para cargar datos hay que tener permiso de **Editor** (si la persona es de afuera de la cuenta) o de Contributor.
- El dólar (`rates`) solo lo puede cambiar la persona dueña del artifact.

## Cómo hacer cambios y sacar una versión nueva

1. Hacé el cambio en `app/index.html` (y en `apps-script/` si también aplica).
2. Subí la versión en `const VERSION='x.y.z'`, dentro de `app/index.html`. Usá:
   - **x** para un cambio grande o que cambia los datos guardados.
   - **y** para una función nueva.
   - **z** para un arreglo.
3. Anotá el cambio en `CHANGELOG.md`.
4. Corré la prueba: `bash tests/run.sh`. Abre la app con una base de datos falsa, carga un gasto y un pago, y deja capturas en `tests/out/`.
5. Hacé un commit en `main` con un mensaje como "Versión X.Y.Z: ...". Si querés marcarla en GitHub, creá un Release con el tag `vX.Y.Z` desde la página del repositorio.
6. Publicá `app/index.html` en el artifact. Pedíselo a Claude en el proyecto ("publicá la versión X.Y.Z") o pegalo a mano en el artifact.

Si cambiás la forma de los datos guardados, la versión nueva tiene que seguir leyendo los gastos y pagos que ya existen.
