# Cambios

## 2.4.3 (18/12/2026)

- El resumen de WhatsApp ya no muestra el tipo de cambio de cada gasto. Sigue mostrando el monto en pesos y en dólares.

## 2.4.2 (15/12/2026)

- Se sacó la categoría Préstamo. Lo que estaba cargado como Préstamo se muestra como **Ayuda**, y al editarlo se guarda así.
- Ayuda ahora tiene ícono de billete con "$", que se entiende mejor que la alcancía.

## 2.4.1 (15/12/2026)

- La categoría Préstamo pasa a llamarse **Ayuda** y tiene ícono de alcancía. Si se cargó algo como Préstamo, se sigue viendo.

## 2.4.0 (15/12/2026)

- Nueva categoría **Préstamo**, para cuando le prestás plata a la Bobe porque no llega a fin de mes. Se divide 50/50 como cualquier gasto.

## 2.3.1 (15/12/2026)

- Inicio vuelve a ser como en la 2.2.1: "Cargar gasto" grande en el encabezado y el "+" redondo al bajar.
- **En los formularios de gasto y de pago, el botón "Guardar" queda fijo abajo** y siempre se ve, sin scrollear. Funciona en celular y en compu.
- Arreglo: en compus de menos de 1500 px los formularios no se abrían como ventana centrada.

## 2.3.0 (15/12/2026)

- **"Cargar gasto" siempre a la vista.** En el celular es un botón naranja fijo abajo, arriba del menú, en todas las pantallas. En la compu va primero en el menú de la izquierda. Ya no hace falta scrollear para encontrarlo.
- Se sacaron el botón grande del encabezado y el "+" flotante, que quedaron repetidos.
- Arreglo: en compus de menos de 1500 px los formularios no se abrían como ventana centrada.

## 2.2.1 (14/12/2026)

Vista para compu, mejorada:

- Usa todo el ancho en monitores grandes (hasta 1640 px de contenido) y la tarjeta verde tiene margen arriba.
- En Inicio ya no se repite "Gastos de la Bobe" en el encabezado.
- Los botones de abajo de "Cargar gasto" ocupan el ancho completo, aunque haya uno solo.
- La flecha del mes siguiente se ve apagada en vez de desaparecer.
- Inicio en compu suma "En qué se gastó" el mes y "Últimos 6 meses" en la columna izquierda.
- Métricas acomoda las tarjetas en dos columnas sin huecos y los 6 indicadores en una fila en pantallas grandes.

## 2.2.0 (14/12/2026)

Cambios visuales:

- **Vista para compu:** con pantalla ancha, el menú va al costado y el contenido se ordena en columnas. Los formularios se abren como una ventana en el centro. En el celular se ve igual que antes.
- **"Cargar gasto" es el botón principal** de Inicio: grande y naranja. "Registrar pago" y "Mandar resumen" pasan a ser botones más chicos. El botón redondo "+" aparece cuando bajás y el grande ya no se ve.
- **Borrar más a mano:** al abrir un gasto o un pago aparece "Borrar" arriba, al lado de la X. Siempre pide confirmación y deja deshacer.
- **Se sacó la categoría Cuidadora** de la lista. Los gastos viejos con esa categoría se siguen viendo.

## 2.1.1 (14/12/2026)

Solo cambios visuales, pensados para la letra grande de Android:

- Inicio: el detalle de cada gasto se lee en hasta 2 líneas y el "te debe" baja de renglón si no entra. El dólar de cada gasto se ve al abrirlo.
- Métricas: los botones del gráfico dicen Pesos / Dólares / Su mitad y ya no se pisan; los meses van con su inicial.
- "Cuentas con tu hermana" acomoda los números en dos filas si no entran.
- El dólar del encabezado ya no se sale del borde.

## 2.1.0 (14/12/2026)

- En Historial y Métricas el botón para cargar gasto es redondo y va a la derecha, así no tapa el contenido.
- Las categorías ya no se cortan con la letra grande de Android.
- Métricas sin gastos muestra un solo mensaje en vez de muchos $0.
- El buscador dice "Buscar gastos", sin texto cortado.
- Más espacio al final de cada pantalla.

## 2.0.1 (14/12/2026)

- Se conectó la app al proyecto de Supabase.
- La clave pública ("publishable") se manda solo en el encabezado `apikey`, como indica Supabase.

## 2.0.0 (14/12/2026)

- **Versión publicada en GitHub Pages con Supabase.** Tu mamá entra con un link y un PIN, sin cuenta.
- Base de datos en `supabase/schema.sql`:
  - las tablas están cerradas y solo se accede por funciones que controlan el PIN contra un hash;
  - se bloquea después de 20 intentos equivocados.
- El dólar oficial compra BNA lo busca el navegador: el de hoy en dolarapi.com y el de días anteriores en argentinadatos.com, con caché.
- La app es instalable en Android: tiene `manifest.webmanifest` e íconos.
- La app pasó a `index.html`, en la raíz del repositorio.
- Se agregó una prueba con un Supabase falso.

## 1.1.0 (14/12/2026)

- La versión de Google ahora pide un **PIN**, que se elige en `Code.gs`. Así tu mamá entra solo con el link y el PIN, sin cuenta.
- El servidor de Google tiene una sola entrada pública (`api`), y las funciones internas no se pueden llamar desde afuera.
- Hay un solo archivo de app (`app/index.html`) para todas las versiones, y se borró la copia `apps-script/index.html`.
- Se agregó una prueba de la versión de Google con un servidor falso (`tests/mock-google.js`).

## 1.0.0 (14/12/2026)

Primera versión.

- Carga de gastos en pesos con categoría, detalle y fecha, convertidos al dólar oficial compra del Banco Nación del día y divididos a la mitad.
- Registro de los pagos de la hermana en USD, con saldo pendiente y botón "Saldar todo".
- Inicio con el mes, el historial con buscador y las métricas:
  - si se gasta más o menos que antes, medido en USD;
  - el gasto mes a mes;
  - las categorías;
  - las cuentas con la hermana;
  - la evolución del dólar.
- Resumen del mes por WhatsApp.
- Datos online compartidos (Artifact de Claude con base de datos) y dólar actualizado solo por una tarea programada de lunes a viernes.
- Alternativa con Google Apps Script + Google Sheets en `apps-script/`.
