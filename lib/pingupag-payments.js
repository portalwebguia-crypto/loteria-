'use strict';

const {randomUUID, createHash} = require('node:crypto');
const {ApiError, env} = require('./api-bootstrap.js');
const {validateBuyer} = require('./blackcat-payments.js');
const {priceItems} = require('./blackcat-simulation.cjs');
const pools = require('./pools.js');
const QRCode = require('qrcode');

const names = {mega:'Mega-Sena',facil:'Lotofácil',quina:'Quina',milionaria:'+Milionária',mania:'Lotomania',timemania:'Timemania',dupla:'Dupla Sena',dia:'Dia de Sorte',loteca:'Loteca',super:'Super Sete'};
const hash = value => createHash('sha256').update(value).digest('hex');
const validToken = value => typeof value === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value);
const orderKey = token => 'payments:pingupag:order:' + hash(token);

function config() {
  const key = env('PINGUPAG_API_KEY');
  let base;
  try { base = new URL(env('PINGUPAG_API_BASE_URL')); } catch {}
  if (!key) throw new ApiError(503, 'Configure PINGUPAG_API_KEY nas variáveis secretas da hospedagem.');
  if (base?.protocol !== 'https:' || base.username || base.password || base.search || base.hash) {
    throw new ApiError(503, 'Configure PINGUPAG_API_BASE_URL com o endereço HTTPS confirmado pela Pingupag.');
  }
  return {key, base:base.href.replace(/\/+$/, '')};
}

async function gateway(path, method = 'GET', body) {
  const settings = config();
  let response;
  try {
    response = await fetch(settings.base + path, {method, redirect:'error', signal:AbortSignal.timeout(12000),
      headers:{'X-API-Key':settings.key, Accept:'application/json', ...(body ? {'Content-Type':'application/json'} : {})},
      body:body ? JSON.stringify(body) : undefined});
    const raw = await response.text();
    let data;
    try { data = JSON.parse(raw); } catch { data = null; }
    if (!response.ok) throw new ApiError(response.status === 400 || response.status === 422 ? 422
      : response.status === 401 || response.status === 403 || response.status === 429 ? 503 : 502,
      typeof data?.message === 'string' ? data.message : typeof data?.error === 'string' ? data.error : 'A Pingupag não confirmou a solicitação.');
    if (!data || typeof data !== 'object') throw new ApiError(502, 'A Pingupag retornou uma resposta inválida.');
    if (data.success === false || data.status === 'error') throw new ApiError(422,
      typeof data.message === 'string' ? data.message : 'A Pingupag não conseguiu processar a solicitação.');
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    console.error('[pingupag-payments] response/connection error', {path, status:response?.status || null,
      contentType:response?.headers.get('content-type') || 'unknown',
      errorName:typeof error?.name === 'string' ? error.name : 'UnknownError',
      causeCode:typeof error?.cause?.code === 'string' ? error.cause.code : undefined});
    throw new ApiError(502, 'Não foi possível confirmar a resposta da Pingupag. Consulte as transações antes de tentar novamente.');
  }
}

async function redis(...args) {
  const {base, token} = (() => {
    const url = env('UPSTASH_REDIS_REST_URL') || env('KV_REST_API_URL');
    const secret = env('UPSTASH_REDIS_REST_TOKEN') || env('KV_REST_API_TOKEN');
    let parsed;
    try { parsed = new URL(url); } catch {}
    if (parsed?.protocol !== 'https:' || !secret) throw new ApiError(503, 'Configure o Redis persistente de pedidos na hospedagem.');
    return {base:parsed.origin, token:secret};
  })();
  try {
    const response = await fetch(base, {method:'POST', redirect:'error', signal:AbortSignal.timeout(5000),
      headers:{Authorization:`Bearer ${token}`, 'Content-Type':'application/json'}, body:JSON.stringify(args)});
    const data = await response.json();
    if (!response.ok || data.error || !Object.hasOwn(data, 'result')) throw new Error();
    return data.result;
  } catch { throw new ApiError(503, 'O armazenamento de pedidos está indisponível.'); }
}
async function load(key) { const raw = await redis('GET', key); return raw ? JSON.parse(raw) : null; }
async function save(key, order) {
  const result = await redis('EVAL', `
    local raw = redis.call('GET', KEYS[1])
    local current = raw and cjson.decode(raw) or {}
    local incoming = cjson.decode(ARGV[1])
    for k,v in pairs(incoming) do current[k] = v end
    local encoded = cjson.encode(current)
    redis.call('SET', KEYS[1], encoded)
    return encoded
  `, 1, key, JSON.stringify(order));
  return JSON.parse(result);
}

function info() {
  config();
  return {publicName:env('BUSINESS_PUBLIC_NAME', 'LOJA ONLINE'), legalName:env('BUSINESS_LEGAL_NAME'),
    taxId:env('BUSINESS_CNPJ'), address:env('BUSINESS_ADDRESS'), contactEmail:env('BUSINESS_CONTACT_EMAIL'),
    privacyUrl:env('BUSINESS_PRIVACY_URL'), termsUrl:env('BUSINESS_TERMS_URL'), simulation:false,
    environment:'live', provider:'pingupag', fulfillmentStatus:'awaiting_registration'};
}
function publicOrder(order, token) {
  return {...info(), orderId:order.id, orderToken:token, amount:order.amount, status:order.status,
    operator:info().publicName, fulfillmentStatus:'awaiting_registration', items:order.items || [],
    qrCode:order.qrCode || '', qrCodeImage:order.qrCodeImage || '', expiresAt:order.expiresAt || null};
}
function normalizeImage(value) {
  if (typeof value !== 'string') return '';
  if (/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) return value;
  return /^[A-Za-z0-9+/]+={0,2}$/.test(value) ? 'data:image/png;base64,' + value : '';
}
async function qrImageFromPixCode(value) {
  try { return await QRCode.toDataURL(value, {errorCorrectionLevel:'M', margin:2, width:320}); }
  catch { return ''; }
}
function orderItems(regularItems, poolItems) {
  return [
    ...regularItems.map(item => ({...Object.fromEntries(['game','numbers','trevos','columns','picks','team','month','repeats','special'].filter(key => Object.hasOwn(item, key)).map(key => [key, item[key]])),
      name:item.game === 'mega' && item.special === 'virada' ? 'Mega da Virada' : names[item.game]})),
    ...poolItems,
  ];
}
async function priceCart(input) {
  if (!Array.isArray(input) || input.length < 1 || input.length > 30) throw new ApiError(422, 'O carrinho deve conter de 1 a 30 itens.');
  const poolInput = input.filter(item => item?.poolId), regularInput = input.filter(item => !item?.poolId);
  let regular = {amount:0};
  if (regularInput.length) {
    try { regular = priceItems(regularInput); } catch (error) { throw new ApiError(422, error.message); }
  }
  let pool = {amount:0, items:[]};
  if (poolInput.length) {
    try { pool = await pools.priceCartItems(poolInput); }
    catch (error) { throw error instanceof ApiError ? error : new ApiError(422, 'Não foi possível validar os bolões.'); }
  }
  const amount = regular.amount + pool.amount;
  if (!Number.isSafeInteger(amount) || amount < 100 || amount > 20000000) throw new ApiError(422, 'Total fora do limite permitido.');
  return {amount, items:orderItems(regularInput, pool.items)};
}

async function createPayment(input) {
  config();
  if (input?.consent !== true) throw new ApiError(422, 'Aceite os termos antes de continuar.');
  if (!validToken(input?.requestId)) throw new ApiError(422, 'Identificador de pedido inválido.');
  const customer = validateBuyer(input?.buyer);
  const priced = await priceCart(input.items);
  const token = 'PP.' + input.requestId, key = orderKey(token);
  const fingerprint = hash(JSON.stringify({items:priced.items, amount:priced.amount, customer}));
  let order = await load(key);
  if (order) {
    if (order.fingerprint !== fingerprint) throw new ApiError(409, 'Este identificador já pertence a outro pedido.');
    if (order.transactionId) return publicOrder(order, token);
    if (order.status !== 'failed') throw new ApiError(409, `Pedido ${order.id} em conferência. Consulte as transações Pingupag antes de tentar novamente.`);
    order.status = 'creating';
    await save(key, order);
  } else {
    order = {id:randomUUID(), fingerprint, items:priced.items, amount:priced.amount, status:'creating', created_at:new Date().toISOString()};
    if (await redis('SET', key, JSON.stringify(order), 'NX') !== 'OK') throw new ApiError(409, 'Pedido em processamento. Consulte novamente em alguns segundos.');
    await redis('ZADD', 'payments:pingupag:orders', Date.now(), key);
  }
  try {
    const result = await gateway('/transaction', 'POST', {amount:priced.amount, description:info().publicName || 'LOJA ONLINE',
      reference:order.id, source:'api_externa',
      customer:{name:customer.name, email:customer.email, document:customer.document.number, phone:customer.phone}});
    const transactionId = result.transaction_id === undefined || result.transaction_id === null ? '' : String(result.transaction_id);
    if (result.status !== 'success' || !transactionId || result.id !== order.id || result.amount !== priced.amount
      || typeof result.qr_code !== 'string' || !result.qr_code.trim()) throw new ApiError(502, 'A resposta da Pingupag não corresponde ao pedido. Consulte as transações antes de tentar novamente.');
    const qrCodeImage = normalizeImage(result.qr_code_base64) || await qrImageFromPixCode(result.qr_code);
    order = await save(key, {...order, transactionId, status:'pending', qrCode:result.qr_code,
      qrCodeImage, expiresAt:result.expires_at || null, updated_at:new Date().toISOString()});
    return publicOrder(order, token);
  } catch (error) {
    if (error.status === 502 || !error.status) await save(key, {...order, status:'pending_review'});
    else await save(key, {...order, status:'failed'});
    throw error;
  }
}
async function paymentStatus(token) {
  config();
  if (typeof token !== 'string' || !token.startsWith('PP.') || !validToken(token.slice(3))) throw new ApiError(404, 'Pedido não encontrado.');
  const key = orderKey(token);
  let order = await load(key);
  if (!order) throw new ApiError(404, 'Pedido não encontrado.');
  if (order.transactionId) {
    const result = await gateway('/query?action=get_transaction&id=' + encodeURIComponent(order.transactionId));
    const data = result.transaction || result.data || result;
    if (data.amount !== undefined && data.amount !== order.amount) throw new ApiError(502, 'A consulta da Pingupag retornou um valor diferente do pedido.');
    if (data.external_id && data.external_id !== order.id) throw new ApiError(502, 'A consulta da Pingupag retornou outro pedido.');
    const state = String(data.status || '').toLowerCase();
    const statuses = {approved:'approved',paid:'approved',success:'approved',pending:'pending',processing:'pending',under_review:'pending',failed:'cancelled',cancelled:'cancelled',canceled:'cancelled',expired:'cancelled',refunded:'refunded',chargeback:'refunded'};
    if (statuses[state]) order = await save(key, {...order, status:statuses[state], updated_at:new Date().toISOString()});
  }
  if (!order.qrCodeImage && order.qrCode) {
    const qrCodeImage = await qrImageFromPixCode(order.qrCode);
    if (qrCodeImage) order = await save(key, {...order, qrCodeImage});
  }
  return publicOrder(order, token);
}

module.exports = {config, info, createPayment, paymentStatus};
