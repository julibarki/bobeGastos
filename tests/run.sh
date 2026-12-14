#!/usr/bin/env bash
# Prueba de humo: abre la app con la base falsa en Chrome sin ventana,
# carga un gasto y un pago, y saca capturas de cada pantalla en tests/out/.
# La prueba "google" usa un servidor de Apps Script falso con PIN 1234 y "supabase" un Supabase falso con PIN 123456.
# Uso: bash tests/run.sh   (necesita google-chrome o chromium y python3)
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=tests/out; mkdir -p "$OUT"
CHROME=$(command -v google-chrome || command -v chromium || command -v chromium-browser)
declare -A STEPS=(
  [inicio]="setTimeout(()=>{add.click();setTimeout(()=>{fMonto.value='160500';fMonto.dispatchEvent(new Event('input'));document.querySelector('[data-c=Farmacia]').click();fSave.click();setTimeout(()=>{addPay.click();setTimeout(()=>{pMonto.value='20';pMonto.dispatchEvent(new Event('input'));pSave.click()},300)},500)},400)},800)"
  [historial]="setTimeout(()=>tHist.click(),800)"
  [metricas]="setTimeout(()=>tMet.click(),800)"
  [formulario]="setTimeout(()=>add.click(),800)"
  [supabase]="setTimeout(()=>{pinIn.value='123456';pinForm.requestSubmit();setTimeout(()=>{add.click();setTimeout(()=>{fMonto.value='32100';fMonto.dispatchEvent(new Event('input'));fSave.click();setTimeout(()=>{addPay.click();setTimeout(()=>{pMonto.value='5';pMonto.dispatchEvent(new Event('input'));pSave.click()},300)},500)},600)},700)},800)"
  [google]="setTimeout(()=>{pinIn.value='1234';pinForm.requestSubmit();setTimeout(()=>{add.click();setTimeout(()=>{fMonto.value='32100';fMonto.dispatchEvent(new Event('input'));fSave.click()},400)},600)},800)"
)
fail=0
for name in "${!STEPS[@]}"; do
  python3 - "$name" "${STEPS[$name]}" <<'PY'
import sys
s=open('index.html',encoding='utf8').read(); m=open({'google':'tests/mock-google.js','supabase':'tests/mock-supabase.js'}.get(sys.argv[1],'tests/mock-db.js'),encoding='utf8').read()
import re; s=re.sub(r"const SUPA=\{[^}]*\};","const SUPA={url:'',key:''};",s,count=1)
if sys.argv[1]=='supabase': s=s.replace("const SUPA={url:'',key:''};","const SUPA={url:'https://prueba.supabase.co',key:'clave-de-prueba'};",1)
s=s.replace('<script>\n{','<script>'+m+'</script>\n<script>\n{',1).replace('</body>','<script>'+sys.argv[2]+'</script></body>')
open('tests/out/'+sys.argv[1]+'.html','w',encoding='utf8').write(s)
PY
  log=$("$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --enable-logging=stderr --v=0 \
    --window-size=412,1400 --virtual-time-budget=6000 --screenshot="$OUT/$name.png" "file://$PWD/$OUT/$name.html" 2>&1 || true)
  if grep -qi "uncaught" <<<"$log"; then echo "ERROR en $name:"; grep -i uncaught <<<"$log"; fail=1; else echo "ok  $name -> $OUT/$name.png"; fi
done
exit $fail
