// Initial references are aligned with the 20/12/2026 site cards. CAIXA refreshes prize, contest, and schedule data.
window.homeProductReference = {
  draws: {
    virada: {"color":"#00a94f","header":"#00a94f","amount":"1.000.000.000,00","short":"1 Bilh\u00e3o","contest":"3100","day":"Sexta-Feira","date":"01/01/2027","time":"11h00","close":"2026-12-31T22:00:00-03:00","price":"6,00"},
    mega: {"color":"#00a94f","header":"#00a94f","amount":"","short":"","contest":"3101","day":"Quinta-Feira","date":"24/12/2026","close":"2026-12-24T20:00:00-03:00","price":"6,00","time":"21h00"},
    facil: {"color":"#92278f","amount":"2.000.000,00","short":"2 Milh\u00f5es","contest":"3865","day":"Segunda-Feira","date":"28/12/2026","time":"21h00","close":"2026-12-28T20:00:00-03:00","price":"3,50"},
    quina: {"color":"#1d216d","amount":"7.500.000,00","short":"7,5 Milh\u00f5es","contest":"7197","day":"Segunda-Feira","date":"28/12/2026","price":"3,00","time":"21h00","close":"2026-12-28T20:00:00-03:00"},
    milionaria: {"color":"#2b327d","amount":"131.000.000,00","short":"131 Milh\u00f5es","contest":"420","day":"Quarta-Feira","date":"30/12/2026","close":"2026-12-30T20:00:00-03:00","price":"6,00","time":"21h00"},
    mania: {"color":"#ed7900","amount":"8.000.000,00","short":"8 Milh\u00f5es","contest":"3016","day":"Segunda-Feira","date":"28/12/2026","close":"2026-12-28T20:00:00-03:00","price":"3,00","time":"21h00"},
    timemania: {"color":"#00863d","header":"#fff200","button":"#fff200","amount":"1.500.000,00","short":"1,5 Milh\u00e3o","contest":"2487","day":"Ter\u00e7a-Feira","date":"29/12/2026","close":"2026-12-29T20:00:00-03:00","price":"3,50","time":"21h00"},
    dupla: {"color":"#af2942","amount":"1.100.000,00","short":"1,1 Milh\u00e3o","contest":"3049","day":"Segunda-Feira","date":"28/12/2026","close":"2026-12-28T20:00:00-03:00","price":"3,00","time":"21h00"},
    loteca: {"color":"#f1162b","amount":"3.500.000,00","short":"3,5 Milh\u00f5es","contest":"1292","day":"S\u00e1bado","date":"09/01/2027","time":"15h00","label":"Apura\u00e7\u00e3o","close":"2027-01-09T14:00:00-03:00","price":"4,00","pool":false},
    dia: {"color":"#ad9718","header":"#e8c41e","amount":"2.400.000,00","short":"2,4 Milh\u00f5es","contest":"1383","day":"Segunda-Feira","date":"28/12/2026","close":"2026-12-28T20:00:00-03:00","price":"2,50","time":"21h00"},
    super: {"color":"#00863d","header":"#bddb29","button":"#85a332","amount":"2.000.000,00","short":"2 Milh\u00f5es","contest":"939","day":"Segunda-Feira","date":"28/12/2026","close":"2026-12-28T20:00:00-03:00","price":"3,00","time":"21h00"}
  },
  countdown(close) {
    const minutes = Math.ceil((Date.parse(close) - Date.now()) / 60000);
    if (minutes <= 0) return 'Apostas encerradas<br>para este concurso';
    const days = Math.floor(minutes / 1440);
    if (days >= 1) return `Apostas se encerram em ${days} ${days === 1 ? 'dia' : 'dias'}`;
    const hours = Math.floor(minutes / 60), remaining = minutes % 60;
    const text = hours ? `${hours} ${hours === 1 ? 'hora' : 'horas'} e ${remaining} minutos` : `${remaining} ${remaining === 1 ? 'minuto' : 'minutos'}`;
    return `Apostas se encerram em<br>${text}`;
  }
};
window.homeProductReference.applyOfficialPrizes = function(prizes) {
  if (!prizes || typeof prizes !== 'object') return;
  const weekdays = ['Domingo','Segunda-Feira','Terça-Feira','Quarta-Feira','Quinta-Feira','Sexta-Feira','Sábado'];
  const million = new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
  for (const [id, prize] of Object.entries(prizes)) {
    const draw = this.draws[id];
    if (!draw || !Number.isFinite(prize?.amount) || prize.amount <= 0 || !Number.isInteger(Number(prize?.contest)) || typeof prize?.date !== 'string') continue;
    const parsed = new Date(`${prize.date}T12:00:00Z`);
    if (Number.isNaN(parsed.valueOf())) continue;
    draw.amount = new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}).format(prize.amount);
    draw.short = prize.amount >= 1000000000 ? `${million.format(prize.amount/1000000000)} Bilhão${prize.amount >= 2000000000 ? 'es' : ''}`
      : prize.amount >= 1000000 ? `${million.format(prize.amount/1000000)} Milh${prize.amount >= 2000000 ? 'ões' : 'ão'}`
      : `${million.format(prize.amount/1000)} Mil`;
    draw.contest = String(prize.contest);
    draw.date = `${prize.date.slice(8,10)}/${prize.date.slice(5,7)}/${prize.date.slice(0,4)}`;
    draw.day = weekdays[parsed.getUTCDay()];
    const sunday = parsed.getUTCDay() === 0;
    draw.time = id === 'virada' || sunday ? '11h00' : id === 'loteca' ? '15h00' : '21h00';
    draw.label = id === 'loteca' ? 'Apuração' : 'Sorteio';
    const closeHour = id === 'virada' ? 22 : id === 'loteca' ? 14 : sunday ? 10 : 20;
    const closeMinute = 0;
    const closeDate = id === 'virada' ? '2026-12-31' : prize.date;
    draw.close = `${closeDate}T${String(closeHour).padStart(2,'0')}:${String(closeMinute).padStart(2,'0')}:00-03:00`;
    draw.official = true;
    const panel = document.getElementById(`${id}-view`)?.querySelector('.mega-contest');
    if (panel) {
      const closeDateText = `${closeDate.slice(8,10)}/${closeDate.slice(5,7)}/${closeDate.slice(0,4)}`;
      const closeTimeText = `${String(closeHour).padStart(2,'0')}h${String(closeMinute).padStart(2,'0')}`;
      const drawDateText = id === 'virada' ? draw.date : `${prize.date.slice(8,10)}/${prize.date.slice(5,7)}/${prize.date.slice(0,4)}`;
      const drawTimeText = draw.time;
      panel.querySelector('h2')?.replaceChildren(`Concurso nº ${draw.contest}`);
      const details = panel.querySelector('p');
      if (details) details.innerHTML = id === 'loteca'
        ? `<strong>Encerramento das Apostas:</strong> ${closeDateText} ${closeTimeText}<br><strong>Estimativa de prêmio:</strong> R$ ${draw.amount}`
        : `<strong>Encerramento das Apostas:</strong> ${closeDateText} ${closeTimeText}<br><strong>Data do Sorteio:</strong> ${drawDateText} ${drawTimeText}<br><strong>Estimativa de prêmio:</strong> R$ ${draw.amount}`;
    }
  }
  window.dispatchEvent(new CustomEvent('lottery:prizes-updated'));
};
async function refreshOfficialPrizes() {
  try {
    const response = await fetch('api/premios', {cache:'no-store', signal:AbortSignal.timeout(10000)});
    if (!response.ok) return;
    const data = await response.json();
    window.homeProductReference.applyOfficialPrizes(data.prizes);
  } catch (_) {}
}
const referencePrizes = {};
for (const [id, draw] of Object.entries(window.homeProductReference.draws)) {
  if (!draw.amount) continue;
  referencePrizes[id] = {
    amount: Number(draw.amount.replace(/\./g, '').replace(',', '.')),
    contest: Number(draw.contest),
    date: `${draw.date.slice(6, 10)}-${draw.date.slice(3, 5)}-${draw.date.slice(0, 2)}`
  };
}
window.homeProductReference.applyOfficialPrizes(referencePrizes);
refreshOfficialPrizes();
setInterval(refreshOfficialPrizes, 15 * 60 * 1000);
setInterval(() => {
  document.querySelectorAll('[data-product-close]').forEach(node => {
    node.innerHTML = window.homeProductReference.countdown(node.dataset.productClose);
  });
}, 60000);
