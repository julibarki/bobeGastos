# Cómo poner en marcha "Gastos de la Bobe"

La app vive en tu cuenta de Google (gratis). Los gastos se guardan en una planilla de Google tuya, que se crea sola.
Se hace una sola vez y lleva unos 10 minutos.

## 1. Crear el proyecto
1. Entrá a https://script.google.com con tu cuenta de Google y tocá **Nuevo proyecto**.
2. Arriba a la izquierda, cambiale el nombre a **Gastos de la Bobe**.
3. En el archivo `Código.gs`, borrá todo lo que tiene y pegá el contenido de **Code.gs**.
4. Tocá el **+** al lado de "Archivos" → **HTML**, y ponele de nombre `index` (sin .html). Borrá lo que trae y pegá el contenido de **index.html**.
5. Guardá (ícono del disquete o Ctrl+S).

## 2. Autorizar y crear la planilla
1. Arriba, en el selector de funciones, elegí **setup** y tocá **Ejecutar**.
2. Google te pide permisos: **Revisar permisos** → tu cuenta → **Configuración avanzada** → **Ir a Gastos de la Bobe (no seguro)** → **Permitir**.
   (Dice "no seguro" solo porque la app es tuya y no está verificada por Google.)
3. En el registro de abajo aparece el link de la planilla y el dólar de hoy. Si ves eso, funciona.

## 3. Publicarla
1. Arriba a la derecha: **Implementar** → **Nueva implementación**.
2. En el engranaje, elegí **Aplicación web**.
3. **Ejecutar como:** Yo. **Quién tiene acceso:** Cualquier usuario.
4. **Implementar** y copiá la **URL de la aplicación web** (termina en `/exec`).

## 4. Instalarla en el Android (vos y tu mamá)
1. Abrí la URL en **Chrome**.
2. Menú **⋮** → **Agregar a la pantalla principal** → **Agregar**.
3. Queda un ícono como cualquier app.

## Para tener en cuenta
- Cualquiera que tenga el link puede ver y cargar gastos: compartilo solo con tu mamá.
- Arriba de la app Google muestra una barrita gris que dice que la creó otro usuario. Es normal.
- El dólar sale de Banco Nación, valor **compra** (el que le conviene a tu mamá): el de hoy de dolarapi.com y el de días anteriores de argentinadatos.com. Si un día no hubo cotización (fin de semana o feriado), usa el último día hábil anterior. Si alguna vez falla, se puede cargar a mano desde el mismo formulario.
- El dólar queda guardado en cada gasto, así que lo cargado no cambia aunque después cambie la cotización.
- Los pagos de tu tía (en dólares) se guardan en la pestaña "Pagos" de la misma planilla. El saldo es la suma de las mitades de todos los gastos menos lo que ya pagó.
- Si te paso una versión nueva: pegás los archivos nuevos y vas a **Implementar** → **Administrar implementaciones** → lápiz → Versión: **Nueva versión** → **Implementar**. El link sigue siendo el mismo.
