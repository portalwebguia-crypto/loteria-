// Product values and dates supplied in the visual reference.
window.homeProductReference = {
  draws: {
    virada: {"color":"#00a94f","header":"#00a94f","amount":"1.000.000.000,00","short":"1 Bilhão","contest":"3100","day":"Sexta-Feira","date":"01/01/2027","time":"11h00","close":"2026-12-31T22:00:00-03:00","price":"6,00"},
    mega: {"color":"#00a94f","header":"#00a94f","amount":"96.000.000,00","short":"96 Milhões","contest":"3093","day":"Quinta-Feira","date":"03/12/2026","close":"2026-12-03T20:00:00-03:00","price":"6,00","time":"21h00"},
    facil: {"color":"#92278f","amount":"2.000.000,00","short":"2 Milhões","contest":"3844","day":"Quinta-Feira","date":"03/12/2026","time":"21h00","close":"2026-12-03T20:00:00-03:00","price":"3,50"},
    quina: {"color":"#1d216d","amount":"2.500.000,00","short":"2,5 Milhões","contest":"7182","day":"Quinta-Feira","date":"03/12/2026","price":"3,00","time":"21h00","close":"2026-12-03T20:00:00-03:00"},
    milionaria: {"color":"#2b327d","amount":"121.000.000,00","short":"121 Milhões","contest":"413","day":"Sexta-Feira","date":"04/12/2026","close":"2026-12-04T20:00:00-03:00","price":"6,00","time":"21h00"},
    mania: {"color":"#ed7900","amount":"500.000,00","short":"500 Mil","contest":"3007","day":"Sexta-Feira","date":"04/12/2026","close":"2026-12-04T20:00:00-03:00","price":"3,00","pool":false,"time":"21h00"},
    timemania: {"color":"#00863d","header":"#fff200","button":"#fff200","amount":"32.500.000,00","short":"32,5 Milhões","contest":"2476","day":"Quinta-Feira","date":"03/12/2026","close":"2026-12-03T20:00:00-03:00","price":"3,50","time":"21h00"},
    dupla: {"color":"#af2942","amount":"17.700.000,00","short":"17,7 Milhões","contest":"3040","day":"Sexta-Feira","date":"04/12/2026","close":"2026-12-04T20:00:00-03:00","price":"3,00","time":"21h00"},
    loteca: {"color":"#f1162b","amount":"600.000,00","short":"600 Mil","contest":"1286","day":"Segunda-Feira","date":"07/12/2026","time":"18h00","label":"Apuração","close":"2026-12-05T15:00:00-03:00","price":"4,00","pool":false},
    dia: {"color":"#ad9718","header":"#e8c41e","amount":"1.400.000,00","short":"1,4 Milhão","contest":"1362","day":"Quinta-Feira","date":"03/12/2026","close":"2026-12-03T20:00:00-03:00","price":"2,50","time":"21h00"},
    super: {"color":"#00863d","header":"#bddb29","button":"#85a332","amount":"1.000.000,00","short":"1 Milhão","contest":"930","day":"Sexta-Feira","date":"04/12/2026","close":"2026-12-04T20:00:00-03:00","price":"3,00","time":"21h00"}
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
setInterval(() => {
  document.querySelectorAll('[data-product-close]').forEach(node => {
    node.innerHTML = window.homeProductReference.countdown(node.dataset.productClose);
  });
}, 60000);
