// Product values and dates supplied in the visual reference.
window.homeProductReference = {
  draws: {
    virada: {"color":"#00a94f","header":"#00a94f","amount":"1.000.000.000,00","short":"1 Bilhão","contest":"3100","day":"Sexta-Feira","date":"01/01/2027","time":"11h00","close":"2026-12-31T22:00:00-03:00","price":"6,00"},
    mega: {"color":"#00a94f","header":"#00a94f","amount":"130.000.000,00","short":"130 Milhões","contest":"3095","day":"Domingo","date":"06/12/2026","close":"2026-12-06T10:00:00-03:00","price":"6,00","time":"11h00"},
    facil: {"color":"#92278f","amount":"2.000.000,00","short":"2 Milhões","contest":"3847","day":"Domingo","date":"06/12/2026","time":"11h00","close":"2026-12-06T10:00:00-03:00","price":"3,50"},
    quina: {"color":"#1d216d","amount":"4.200.000,00","short":"4,2 Milhões","contest":"7179","day":"Domingo","date":"06/12/2026","price":"3,00","time":"11h00","close":"2026-12-06T10:00:00-03:00"},
    milionaria: {"color":"#2b327d","amount":"123.000.000,00","short":"123 Milhões","contest":"414","day":"Quarta-Feira","date":"09/12/2026","close":"2026-12-09T20:00:00-03:00","price":"6,00","time":"21h00"},
    mania: {"color":"#ed7900","amount":"1.100.000,00","short":"1,1 Milhão","contest":"3008","day":"Segunda-Feira","date":"07/12/2026","close":"2026-12-07T20:00:00-03:00","price":"3,00","pool":false,"time":"21h00"},
    timemania: {"color":"#00863d","header":"#fff200","button":"#fff200","amount":"33.000.000,00","short":"33 Milhões","contest":"2477","day":"Domingo","date":"06/12/2026","close":"2026-12-06T10:00:00-03:00","price":"3,50","time":"11h00"},
    dupla: {"color":"#af2942","amount":"18.300.000,00","short":"18,3 Milhões","contest":"3041","day":"Segunda-Feira","date":"07/12/2026","close":"2026-12-07T20:00:00-03:00","price":"3,00","time":"21h00"},
    loteca: {"color":"#f1162b","amount":"","short":"","contest":"1288","day":"Terça-Feira","date":"08/12/2026","time":"13h00","label":"Apuração","close":"2026-12-08T12:00:00-03:00","price":"4,00","pool":false},
    dia: {"color":"#ad9718","header":"#e8c41e","amount":"2.000.000,00","short":"2 Milhões","contest":"1365","day":"Domingo","date":"06/12/2026","close":"2026-12-06T10:00:00-03:00","price":"2,50","time":"11h00"},
    super: {"color":"#00863d","header":"#bddb29","button":"#85a332","amount":"1.100.000,00","short":"1,1 Milhão","contest":"931","day":"Segunda-Feira","date":"07/12/2026","close":"2026-12-07T20:00:00-03:00","price":"3,00","time":"21h00"}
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
