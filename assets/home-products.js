// Product values and dates supplied in the visual reference.
window.homeProductReference = {
  draws: {
    virada: {"color":"#00a94f","header":"#00a94f","amount":"1.000.000.000,00","short":"1 Bilhão","contest":"3100","day":"Sexta-Feira","date":"01/01/2027","time":"11h00","close":"2026-12-31T20:00:00-03:00","price":"6,00"},
    mega: {"color":"#00a94f","header":"#00a94f","amount":"88.000.000,00","short":"88 Milhões","contest":"3093","day":"Terça-Feira","date":"01/12/2026","close":"2026-12-01T21:00:00-03:00","price":"6,00","time":"21h00"},
    facil: {"color":"#92278f","amount":"2.000.000,00","short":"2 Milhões","contest":"3843","day":"Terça-Feira","date":"01/12/2026","time":"21h00","close":"2026-12-01T21:00:00-03:00","price":"3,50"},
    quina: {"color":"#1d216d","amount":"1.300.000,00","short":"1,3 Milhão","contest":"7175","day":"Terça-Feira","date":"01/12/2026","price":"3,00","time":"21h00","close":"2026-12-01T21:00:00-03:00"},
    milionaria: {"color":"#2b327d","amount":"120.000.000,00","short":"120 Milhões","contest":"412","day":"Quarta-Feira","date":"02/12/2026","close":"2026-12-02T20:00:00-03:00","price":"6,00","time":"21h00"},
    mania: {"color":"#ed7900","amount":"5.000.000,00","short":"5 Milhões","contest":"3006","day":"Quarta-Feira","date":"02/12/2026","close":"2026-12-02T20:00:00-03:00","price":"3,00","pool":false,"time":"21h00"},
    timemania: {"color":"#00863d","header":"#fff200","button":"#fff200","amount":"32.000.000,00","short":"32 Milhões","contest":"2475","day":"Terça-Feira","date":"01/12/2026","close":"2026-12-01T21:00:00-03:00","price":"3,50","time":"21h00"},
    dupla: {"color":"#af2942","amount":"17.000.000,00","short":"17 Milhões","contest":"3039","day":"Quarta-Feira","date":"02/12/2026","close":"2026-12-02T20:00:00-03:00","price":"3,00","time":"21h00"},
    loteca: {"color":"#f1162b","amount":"2.500.000,00","short":"2,5 Milhões","contest":"1286","day":"Quarta-Feira","date":"02/12/2026","time":"14h15","label":"Apuração","close":"2026-12-02T14:15:00-03:00","price":"4,00","pool":false},
    dia: {"color":"#ad9718","header":"#e8c41e","amount":"900.000,00","short":"900 Mil","contest":"1361","day":"Terça-Feira","date":"01/12/2026","close":"2026-12-01T21:00:00-03:00","price":"2,50","time":"21h00"},
    super: {"color":"#00863d","header":"#bddb29","button":"#85a332","amount":"900.000,00","short":"900 Mil","contest":"929","day":"Quarta-Feira","date":"02/12/2026","close":"2026-12-02T20:00:00-03:00","price":"3,00","time":"21h00"}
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
