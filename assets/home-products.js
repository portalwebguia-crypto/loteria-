// Initial references are current for 10/12/2026. CAIXA refreshes prize, contest, and schedule data; prices are the current minimum bets.
window.homeProductReference = {
  draws: {
    virada: {"color":"#00a94f","header":"#00a94f","amount":"1.000.000.000,00","short":"1 Bilh\u00e3o","contest":"3100","day":"Sexta-Feira","date":"01/01/2027","time":"11h00","close":"2026-12-31T22:00:00-03:00","price":"6,00"},
    mega: {"color":"#00a94f","header":"#00a94f","amount":"7.000.000,00","short":"7 Milh\u00f5es","contest":"3097","day":"Quinta-Feira","date":"10/12/2026","close":"2026-12-10T20:00:00-03:00","price":"6,00","time":"21h00"},
    facil: {"color":"#92278f","amount":"2.000.000,00","short":"2 Milh\u00f5es","contest":"3851","day":"Quinta-Feira","date":"10/12/2026","time":"21h00","close":"2026-12-10T20:00:00-03:00","price":"3,50"},
    quina: {"color":"#1d216d","amount":"8.000.000,00","short":"8 Milh\u00f5es","contest":"7183","day":"Quinta-Feira","date":"10/12/2026","price":"3,00","time":"21h00","close":"2026-12-10T20:00:00-03:00"},
    milionaria: {"color":"#2b327d","amount":"124.000.000,00","short":"124 Milh\u00f5es","contest":"415","day":"Sexta-Feira","date":"11/12/2026","close":"2026-12-11T20:00:00-03:00","price":"6,00","time":"21h00"},
    mania: {"color":"#ed7900","amount":"2.500.000,00","short":"2,5 Milh\u00f5es","contest":"3010","day":"Sexta-Feira","date":"11/12/2026","close":"2026-12-11T20:00:00-03:00","price":"3,00","pool":false,"time":"21h00"},
    timemania: {"color":"#00863d","header":"#fff200","button":"#fff200","amount":"34.500.000,00","short":"34,5 Milh\u00f5es","contest":"2479","day":"Quinta-Feira","date":"10/12/2026","close":"2026-12-10T20:00:00-03:00","price":"3,50","time":"21h00"},
    dupla: {"color":"#af2942","amount":"19.800.000,00","short":"19,8 Milh\u00f5es","contest":"3043","day":"Sexta-Feira","date":"11/12/2026","close":"2026-12-11T20:00:00-03:00","price":"3,00","time":"21h00"},
    loteca: {"color":"#f1162b","amount":"2.000.000,00","short":"2 Milh\u00f5es","contest":"1289","day":"S\u00e1bado","date":"12/12/2026","time":"11h00","label":"Apura\u00e7\u00e3o","close":"2026-12-12T14:00:00-03:00","price":"4,00","pool":false},
    dia: {"color":"#ad9718","header":"#e8c41e","amount":"450.000,00","short":"450 Mil","contest":"1369","day":"Quinta-Feira","date":"10/12/2026","close":"2026-12-10T20:00:00-03:00","price":"2,50","time":"21h00"},
    super: {"color":"#00863d","header":"#bddb29","button":"#85a332","amount":"1.300.000,00","short":"1,3 Milh\u00e3o","contest":"933","day":"Sexta-Feira","date":"11/12/2026","close":"2026-12-11T20:00:00-03:00","price":"3,00","time":"21h00"}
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
    if (!draw || !Number.isFinite(prize?.amount) || !Number.isInteger(Number(prize?.contest)) || typeof prize?.date !== 'string') continue;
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
    draw.time = id === 'virada' || id === 'loteca' || sunday ? '11h00' : '21h00';
    draw.label = id === 'loteca' ? 'Apuração' : 'Sorteio';
    const closeHour = id === 'virada' ? 22 : id === 'loteca' ? 14 : sunday ? 10 : 20;
    const closeMinute = sunday && id !== 'virada' && id !== 'loteca' ? 45 : 0;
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
refreshOfficialPrizes();
setInterval(refreshOfficialPrizes, 15 * 60 * 1000);
setInterval(() => {
  document.querySelectorAll('[data-product-close]').forEach(node => {
    node.innerHTML = window.homeProductReference.countdown(node.dataset.productClose);
  });
}, 60000);