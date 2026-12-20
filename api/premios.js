'use strict';
const {endpoint, requireMethod, json} = require('../lib/api-bootstrap.js');

const sources = {mega:'megasena', quina:'quina', facil:'lotofacil', milionaria:'maismilionaria', timemania:'timemania', dupla:'duplasena', dia:'diadesorte', super:'supersete', mania:'lotomania', loteca:'loteca'};
let cached, expires = 0;
module.exports = endpoint(async (req, res) => {
  requireMethod(req, res, 'GET');
  if (cached && Date.now() < expires) return json(res, {prizes:cached});
  const today = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const prizes = {};
  await Promise.all(Object.entries(sources).map(async ([game, slug]) => {
    try {
      const response = await fetch(`https://servicebus2.caixa.gov.br/portaldeloterias/api/${slug}`, {signal:AbortSignal.timeout(6000), redirect:'error'});
      if (!response.ok) return;
      const data = await response.json();
      const parts = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data.dataProximoConcurso || '');
      const date = parts && `${parts[3]}-${parts[2]}-${parts[1]}`;
      const contest = Number(data.numeroConcursoProximo);
      const weekday = date && new Date(`${date}T12:00:00Z`).getUTCDay();
      const closeHour = game === 'loteca' ? 14 : weekday === 0 ? 10 : 20;
      const stillOpenToday = date === today && Date.now() < Date.parse(`${date}T${String(closeHour).padStart(2,'0')}:00:00-03:00`);
      const isVirada = game === 'mega' && (contest === 3100 || date === '2027-01-01');
      const isStaleLoteca = game === 'loteca' && contest === 1290 && date === '2026-12-19';
      if (!isVirada && !isStaleLoteca && date && (date > today || stillOpenToday) && Number.isInteger(contest) && contest > 0 && Number.isFinite(data.valorEstimadoProximoConcurso) && data.valorEstimadoProximoConcurso > 0) prizes[game] = {amount:data.valorEstimadoProximoConcurso, contest, date};
    } catch (_) { /* uma fonte indisponível não deve impedir as demais */ }
  }));
  if (today <= '2026-12-31') prizes.virada = {amount:1000000000, contest:3100, date:'2027-01-01'};
  cached = prizes; expires = Date.now() + 60000;
  return json(res, {prizes});
});
