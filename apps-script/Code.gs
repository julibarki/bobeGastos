/**
 * Gastos de la Bobe — backend (Google Apps Script)
 *
 * Guarda los gastos en una planilla de Google que se crea sola la primera vez,
 * y busca el dólar oficial (compra, Banco Nación) del día de cada gasto.
 *
 * Fuentes del dólar:
 *  - Hoy:            https://dolarapi.com/v1/dolares/oficial
 *  - Días anteriores: https://api.argentinadatos.com/v1/cotizaciones/dolares/oficial/AAAA/MM/DD
 *    (si ese día no hubo cotización, fin de semana o feriado, toma el último día hábil anterior)
 */

var SHEET_NAME = 'Gastos';
var HEADERS = ['id', 'fecha', 'monto_ars', 'categoria', 'descripcion',
               'dolar_compra', 'fecha_dolar', 'total_usd', 'tia_debe_usd', 'creado'];
var TZ = 'America/Argentina/Buenos_Aires';

/**
 * PIN de acceso. Elegí uno (por ejemplo 4 a 6 números) y escribilo entre las comillas.
 * Tu mamá y vos lo ponen una sola vez en cada celular. Dejalo vacío ('') para no pedir PIN.
 */
var PIN = '';
var PAY_SHEET = 'Pagos';
var PAY_HEADERS = ['id', 'fecha', 'monto_usd', 'nota', 'creado'];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Gastos de la Bobe')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover')
    .addMetaTag('mobile-web-app-capable', 'yes')
    .addMetaTag('theme-color', '#00463c')
    .setFaviconUrl('https://fonts.gstatic.com/s/i/short-term/release/materialsymbolsrounded/savings/default/48px.svg');
}

/* ---------- Planilla ---------- */

function sheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create('Gastos de la Bobe (datos de la app)');
    props.setProperty('SHEET_ID', ss.getId());
    var first = ss.getSheets()[0];
    first.setName(SHEET_NAME);
    first.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    first.setFrozenRows(1);
  }
  return ss.getSheetByName(SHEET_NAME);
}

function paySheet_() {
  var ss = sheet_().getParent();
  var sh = ss.getSheetByName(PAY_SHEET);
  if (!sh) {
    sh = ss.insertSheet(PAY_SHEET);
    sh.getRange(1, 1, 1, PAY_HEADERS.length).setValues([PAY_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

/** Corré esta función una vez desde el editor para crear la planilla y ver su link. */
function setup() {
  var sh = sheet_();
  Logger.log('Planilla lista: ' + sh.getParent().getUrl());
  Logger.log('Prueba del dólar de hoy: ' + JSON.stringify(getRate_(today_())));
}

function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }

function rowToObj_(r) {
  var f = r[1] instanceof Date ? Utilities.formatDate(r[1], TZ, 'yyyy-MM-dd') : String(r[1]);
  var fd = r[6] instanceof Date ? Utilities.formatDate(r[6], TZ, 'yyyy-MM-dd') : String(r[6]);
  return {
    id: String(r[0]), fecha: f, monto: Number(r[2]), categoria: String(r[3]),
    descripcion: String(r[4]), dolar: Number(r[5]), fechaDolar: fd,
    totalUsd: Number(r[7]), tiaUsd: Number(r[8])
  };
}

function listExpenses_() {
  var sh = sheet_();
  var n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, HEADERS.length).getValues()
    .filter(function (r) { return r[0] !== ''; })
    .map(rowToObj_);
}

function clean_(e) {
  var monto = Math.round(Number(e.monto) * 100) / 100;
  if (!(monto > 0)) throw new Error('El monto tiene que ser mayor a cero.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.fecha)) throw new Error('Fecha inválida.');
  var dolar = Number(e.dolar);
  var fechaDolar = e.fechaDolar;
  if (!(dolar > 0)) {
    var r = getRate_(e.fecha);
    dolar = r.compra; fechaDolar = r.fecha;
  }
  var total = Math.round(monto / dolar * 100) / 100;
  return {
    fecha: e.fecha, monto: monto,
    categoria: String(e.categoria || 'Otros').slice(0, 40),
    descripcion: String(e.descripcion || '').slice(0, 200),
    dolar: dolar, fechaDolar: fechaDolar || e.fecha,
    totalUsd: total, tiaUsd: Math.round(total / 2 * 100) / 100
  };
}

function toRow_(id, c) {
  return [id, c.fecha, c.monto, c.categoria, c.descripcion, c.dolar, c.fechaDolar,
          c.totalUsd, c.tiaUsd, new Date()];
}

function addExpense_(e) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var c = clean_(e);
    var id = Utilities.getUuid();
    sheet_().appendRow(toRow_(id, c));
    c.id = id;
    return c;
  } finally { lock.releaseLock(); }
}

function findRow_(sh, id) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return -1;
  var ids = sh.getRange(2, 1, n, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return -1;
}

function updateExpense_(e) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = sheet_();
    var row = findRow_(sh, e.id);
    if (row < 0) throw new Error('No encontré ese gasto.');
    var c = clean_(e);
    sh.getRange(row, 1, 1, HEADERS.length).setValues([toRow_(e.id, c)]);
    c.id = e.id;
    return c;
  } finally { lock.releaseLock(); }
}

function deleteExpense_(id) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = sheet_();
    var row = findRow_(sh, id);
    if (row > 0) sh.deleteRow(row);
    return true;
  } finally { lock.releaseLock(); }
}

/* ---------- Entrada única desde la app (con PIN) ---------- */

var API_ = {
  bootstrap: bootstrap_, getRate: getRate_,
  addExpense: addExpense_, updateExpense: updateExpense_, deleteExpense: deleteExpense_,
  addPayment: addPayment_, updatePayment: updatePayment_, deletePayment: deletePayment_
};

/** La app llama solo a esta función. Las demás terminan en _ y no se pueden llamar desde afuera. */
function api(pin, fn, args) {
  if (PIN && String(pin || '') !== String(PIN)) {
    Utilities.sleep(800); // frena a quien intente adivinar
    throw new Error('PIN_INVALIDO');
  }
  if (!Object.prototype.hasOwnProperty.call(API_, fn)) throw new Error('Acción desconocida.');
  return API_[fn].apply(null, args || []);
}

/* ---------- Pagos de la tía (en USD) ---------- */

function listPayments_() {
  var sh = paySheet_();
  var n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, PAY_HEADERS.length).getValues()
    .filter(function (r) { return r[0] !== ''; })
    .map(function (r) {
      return { id: String(r[0]),
               fecha: r[1] instanceof Date ? Utilities.formatDate(r[1], TZ, 'yyyy-MM-dd') : String(r[1]),
               usd: Number(r[2]), nota: String(r[3]) };
    });
}

function cleanPay_(p) {
  var usd = Math.round(Number(p.usd) * 100) / 100;
  if (!(usd > 0)) throw new Error('El pago tiene que ser mayor a cero.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.fecha)) throw new Error('Fecha inválida.');
  return { fecha: p.fecha, usd: usd, nota: String(p.nota || '').slice(0, 200) };
}

function addPayment_(p) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var c = cleanPay_(p); c.id = Utilities.getUuid();
    paySheet_().appendRow([c.id, c.fecha, c.usd, c.nota, new Date()]);
    return c;
  } finally { lock.releaseLock(); }
}

function updatePayment_(p) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = paySheet_(); var row = findRow_(sh, p.id);
    if (row < 0) throw new Error('No encontré ese pago.');
    var c = cleanPay_(p); c.id = p.id;
    sh.getRange(row, 1, 1, 4).setValues([[c.id, c.fecha, c.usd, c.nota]]);
    return c;
  } finally { lock.releaseLock(); }
}

function deletePayment_(id) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = paySheet_(); var row = findRow_(sh, id);
    if (row > 0) sh.deleteRow(row);
    return true;
  } finally { lock.releaseLock(); }
}

/* ---------- Dólar oficial (compra) ---------- */

function fetchJson_(url) {
  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { Accept: 'application/json' } });
  if (res.getResponseCode() !== 200) return null;
  try { return JSON.parse(res.getContentText()); } catch (e) { return null; }
}

/**
 * Devuelve {compra, venta, fecha, fuente} para el día pedido (AAAA-MM-DD).
 * Si ese día no hubo cotización, busca hacia atrás hasta 10 días.
 */
function getRate_(fecha) {
  fecha = fecha || today_();
  var cache = CacheService.getScriptCache();
  var hoy = today_();
  var key = 'rate_' + fecha;
  var hit = cache.get(key);
  if (hit) return JSON.parse(hit);

  var out = null;
  if (fecha >= hoy) {
    var j = fetchJson_('https://dolarapi.com/v1/dolares/oficial');
    if (j && j.compra) {
      out = { compra: Number(j.compra), venta: Number(j.venta),
              fecha: String(j.fechaActualizacion || hoy).slice(0, 10), fuente: 'Banco Nación (hoy)' };
    }
  }
  if (!out) {
    var d = new Date(fecha + 'T12:00:00Z');
    for (var i = 0; i < 10 && !out; i++) {
      var p = Utilities.formatDate(d, 'UTC', 'yyyy/MM/dd');
      var k = fetchJson_('https://api.argentinadatos.com/v1/cotizaciones/dolares/oficial/' + p);
      if (k && k.compra) {
        out = { compra: Number(k.compra), venta: Number(k.venta), fecha: String(k.fecha), fuente: 'Banco Nación' };
      }
      d.setUTCDate(d.getUTCDate() - 1);
    }
  }
  if (!out) throw new Error('No pude traer el dólar. Probá de nuevo en un rato o cargalo a mano.');
  // Hoy cambia durante el día: cache corto. Días pasados: cache largo.
  cache.put(key, JSON.stringify(out), fecha >= hoy ? 900 : 21600);
  return out;
}

/** Una sola llamada al abrir la app: gastos + dólar de hoy. */
function bootstrap_() {
  var rate = null;
  try { rate = getRate_(today_()); } catch (e) { rate = null; }
  return { gastos: listExpenses_(), pagos: listPayments_(), dolarHoy: rate, hoy: today_(),
           planilla: sheet_().getParent().getUrl() };
}
