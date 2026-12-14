# Instalar Gastos de la Bobe con Google (link sin cuentas)

Con esta versión, tu mamá entra con un **link** y un **PIN**, sin ninguna cuenta. Los datos quedan en una planilla de Google tuya y el dólar se busca solo.
Se hace una sola vez y lleva unos 10 minutos, desde la computadora.

## 1. Crear el proyecto
1. Entrá a https://script.google.com con tu cuenta de Google y tocá **Nuevo proyecto**.
2. Arriba a la izquierda, cambiale el nombre a **Gastos de la Bobe**.
3. En `Código.gs`, borrá todo y pegá el contenido de [`apps-script/Code.gs`](../apps-script/Code.gs).
4. **Elegí el PIN:** en la línea `var PIN = '';`, escribí uno entre las comillas, por ejemplo `var PIN = '4821';`.
5. Tocá el **+** al lado de "Archivos" → **HTML**, y ponele de nombre `index`. Borrá lo que trae y pegá el contenido de [`app/index.html`](../app/index.html).
6. Guardá (Ctrl+S).

## 2. Autorizar y crear la planilla
1. Arriba, en el selector de funciones, elegí **setup** y tocá **Ejecutar**.
2. Google pide permisos: **Revisar permisos** → tu cuenta → **Configuración avanzada** → **Ir a Gastos de la Bobe (no seguro)** → **Permitir**.
   Dice "no seguro" solo porque la app es tuya y Google no la verificó.
3. En el registro de abajo aparece el link de la planilla y el dólar de hoy. Si los ves, funciona.

## 3. Publicarla
1. **Implementar** → **Nueva implementación** → en el engranaje elegí **Aplicación web**.
2. **Ejecutar como:** Yo. **Quién tiene acceso:** **Cualquier usuario** (así tu mamá no necesita cuenta).
3. **Implementar** y copiá la **URL de la aplicación web** (termina en `/exec`).

## 4. En los celulares
1. Mandale a tu mamá el link y, aparte, el PIN.
2. Que lo abra en **Chrome** y ponga el PIN (se pide una sola vez en cada celular).
3. Después **⋮** → **Agregar a la pantalla principal**. Vos hacé lo mismo en el tuyo.

## Actualizar a una versión nueva
1. Pegá el `Code.gs` y el `app/index.html` nuevos en sus archivos. Acordate de volver a poner tu PIN en `var PIN`.
2. **Implementar** → **Administrar implementaciones** → lápiz → Versión: **Nueva versión** → **Implementar**.

El link sigue siendo el mismo.

## Para tener en cuenta
- Los datos los puede ver y cargar quien tenga el link y el PIN. No los publiques.
- Arriba de la app, Google muestra una barrita gris que dice que la creó otro usuario. Es normal.
- El dólar es el oficial **compra** del Banco Nación:
  - El de hoy lo trae de dolarapi.com.
  - El de días anteriores, de argentinadatos.com.
  - Si un día no hubo cotización, usa el último día hábil anterior.
  - Siempre se puede cambiar a mano en el formulario.
- Los gastos quedan en la pestaña **Gastos** de la planilla y los pagos de la tía en **Pagos**. Cada gasto guarda el dólar con el que se calculó.
