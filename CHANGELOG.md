# Cambios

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
