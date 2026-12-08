// Preserve campaign source information while visitors move between Amanzi pages.
(() => {
  try {
    const params = new URLSearchParams(window.location.search);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "pathway"];
    const incoming = {};
    keys.forEach(key => {
      const value = params.get(key);
      if (value) incoming[key] = value.slice(0, 120);
    });
    if (Object.keys(incoming).length) {
      const previous = JSON.parse(sessionStorage.getItem("amanzi_campaign_tracking") || "{}");
      const referrer = document.referrer ? new URL(document.referrer).hostname : "direct";
      sessionStorage.setItem("amanzi_campaign_tracking", JSON.stringify({
        ...previous,
        ...incoming,
        landing_page: previous.landing_page || window.location.pathname,
        referrer: previous.referrer || referrer
      }));
    }
  } catch (_) {
    // Tracking is optional; a browser privacy setting must never block navigation.
  }
})();
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.navigation');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}));
document.getElementById('year').textContent = new Date().getFullYear();
