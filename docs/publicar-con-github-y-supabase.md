# Publicar Gastos de la Bobe con GitHub Pages + Supabase

Así queda la app en un link propio (`https://julibarki.github.io/bobeGastos/`). Tu mamá entra con ese link y un PIN, **sin ninguna cuenta**. Los datos quedan online en Supabase (gratis) y el dólar se busca solo.

## 1. Publicar el sitio (GitHub)
1. En el repositorio: **Settings → General**. Al final, en "Danger Zone", tocá **Change visibility → Public**.
   El plan gratis de GitHub publica sitios solo desde repositorios públicos. En el código no hay datos: los gastos están en Supabase, detrás del PIN.
2. **Settings → Pages**. En "Build and deployment" elegí **Deploy from a branch**, rama **main**, carpeta **/ (root)**, y tocá **Save**.
3. En uno o dos minutos la app queda en `https://julibarki.github.io/bobeGastos/`.

## 2. Crear la base de datos (Supabase)
1. Entrá a https://supabase.com → **Start your project** → entrá con tu cuenta de GitHub.
2. **New project**:
   - Nombre: `gastos-bobe`.
   - Inventá una contraseña de base de datos y guardala. No hace falta pasársela a nadie.
   - Región: **South America (São Paulo)**.
3. Cuando termine de crearse: **SQL Editor → New query**.
4. Pegá todo [`supabase/schema.sql`](../supabase/schema.sql). En la línea marcada, **cambiá 123456 por tu PIN** (6 números o más) y tocá **Run**. Tiene que decir "Listo: base creada y PIN guardado".

## 3. Conectar la app con la base
1. En Supabase: **Project Settings → API Keys**, o el botón **Connect** arriba.
2. Copiá la **Project URL** (termina en `.supabase.co`) y la clave **anon public** (también llamada **publishable**).
   Esa clave es pública: va dentro de la app.
   **Nunca** pases la clave **service_role** o **secret**.
3. Escribilas en `index.html`, en la línea `const SUPA={url:'',key:''};`, o pasáselas a Claude para que lo haga.

## 4. En los celulares
1. Abrí el link en **Chrome** y poné el PIN (se pide una vez por celular).
2. **⋮ → Instalar app** (o "Agregar a la pantalla principal"). Queda con su ícono, a pantalla completa.

## Cambiar el PIN
Volvé a correr `supabase/schema.sql` con el PIN nuevo. Los datos no se tocan. Los celulares van a pedir el PIN nuevo la próxima vez que abran la app.

## Seguridad, en corto
- Las tablas están cerradas: nadie puede leerlas ni escribirlas directamente.
- La app usa solo funciones `app_*`, y cada una controla el PIN contra un hash guardado en la base.
- Después de 20 PIN equivocados en 15 minutos, la app se bloquea un rato.
- Supabase hace copias de seguridad diarias. También podés bajar todo desde **Table Editor → gastos/pagos → Export to CSV**.
- Ojo: un proyecto gratis de Supabase se **pausa si no se usa durante una semana**. Si pasa, se reactiva desde el panel de Supabase con un clic.
