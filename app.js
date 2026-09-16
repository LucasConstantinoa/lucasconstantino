// Add the verified business number here, including country and area code.
const WHATSAPP_NUMBER = '5548998201160';
const root = document.documentElement;
root.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
document.querySelector('.theme').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
});
const dialog = document.querySelector('#contact-dialog');
document.querySelectorAll('.contact-button').forEach(button => {
  button.addEventListener('click', () => {
    if (/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
      const message = encodeURIComponent('Olá, Lucas! Quero conversar sobre gestão de tráfego pago para o meu negócio.');
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank', 'noopener,noreferrer');
    } else {
      dialog.showModal();
    }
  });
});
document.querySelectorAll('.close, .close-dialog').forEach(button => button.addEventListener('click', () => dialog.close()));
dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }
});
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const mobile = matchMedia('(max-width: 700px)').matches;
    gsap.from('.hero h1', {opacity: 0, duration: .85, ease: 'power2.out'});
    gsap.to('.line-one', {xPercent: mobile ? -3 : -7, ease:'none', scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
    gsap.to('.line-two', {xPercent: mobile ? 2 : 5, ease:'none', scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.2}});
    gsap.to('.line-three', {xPercent: mobile ? -2 : -5, ease:'none', scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.4}});
    gsap.to('.line-four', {xPercent: mobile ? 4 : 12, ease:'none', scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.6}});
    gsap.to('.hero-arrow', {rotation:45,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
    gsap.to('.ticker-track', {xPercent:-25,ease:'none',scrollTrigger:{trigger:'.ticker',start:'top bottom',end:'bottom top',scrub:1}});
    gsap.utils.toArray('.reveal').forEach(element => gsap.from(element,{opacity:.2,duration:.7,ease:'power2.out',scrollTrigger:{trigger:element,start:'top 91%',toggleActions:'play none none reverse'}}));
  });
  document.querySelectorAll('details').forEach(detail => detail.addEventListener('toggle', () => ScrollTrigger.refresh()));
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
