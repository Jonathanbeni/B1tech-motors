/* B1 Tech Motors — scripts de la page */
{
  // Prestations : données -> cartes
  const S = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">';
  const services = [
    ['Entretien courant', 'Vidange et filtres, révision constructeur, niveaux, contrat d\'entretien personnalisé.', '<path d="M12 3c3 4 5 6.5 5 9.5a5 5 0 0 1-10 0C7 9.5 9 7 12 3Z"/><path class="a" d="M10 13a2 2 0 0 0 2 2"/>'],
    ['Freinage', 'Plaquettes et disques, purge du circuit, contrôle et remplacement des flexibles.', '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.5"/><path class="a" d="M5 8.5A8 8 0 0 1 9 4.4"/>'],
    ['Électricité & dépannage', 'Batterie, diagnostic électrique, démarreur, alternateur, dépannage sur place.', '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M7 7V5h3v2M14 7V5h3v2"/><path class="a" d="M12.5 9.5 10 13.5h4l-2.5 4"/>'],
    ['Diagnostic', 'Valise multimarque, lecture et effacement des codes défauts, recherche de pannes.', '<rect x="3" y="4" width="18" height="12" rx="2"/><path class="a" d="M6 11l2.5-3 2.5 4 2-2.5 1.5 1.5H18"/><path d="M9 20h6M12 16v4"/>'],
    ['Pneumatiques', 'Changement de pneus, contrôle de l\'usure et de la pression.', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path class="a" d="M12 3v5M12 16v5M3 12h5M16 12h5"/>'],
    ['Autres réparations', 'Embrayage, courroie de distribution, suspensions et amortisseurs, et bien plus.', '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4Z"/>']
  ];
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  document.getElementById('cards').innerHTML = services.map((s, i) =>
    `<a class="cd" href="#contact" aria-label="${s[0]} : demander un devis"><span class="n">${String(i + 1).padStart(2, '0')}</span><h3>${s[0]}</h3><p>${s[1]}</p><span class="sp"></span><span class="ar">${arrow}</span><span class="pg" aria-hidden="true">${S}${s[2]}</svg></span></a>`
  ).join('');

  // Menu mobile
  const nav = document.getElementById('nav'), b = document.querySelector('.burger');
  b.addEventListener('click', () => b.setAttribute('aria-expanded', nav.classList.toggle('open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }));

  // Apparition au défilement
  if ('IntersectionObserver' in window) {
    const els = document.querySelectorAll('.cd, .st li, .badges li, .ab, .zt');
    els.forEach(e => e.classList.add('rv'));
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
  }
}
