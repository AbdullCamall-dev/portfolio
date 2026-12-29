/** Executa no head, antes do conteúdo. Sem JS, não esconde o HTML. */
export const introBootstrap = `(() => {
  const root = document.documentElement;
  if (location.pathname !== '/' || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    if (sessionStorage.getItem('portfolio:intro:v1')) return;
    sessionStorage.setItem('portfolio:intro:v1', 'seen');
  } catch {}
  root.dataset.intro = 'pending';
  root.dataset.buildStartup = 'true';
  const skip = (event) => {
    if (event.target instanceof Element && event.target.closest('[data-intro-skip]')) {
      const pending = root.dataset.intro === 'pending';
      delete root.dataset.intro;
      if (pending) delete root.dataset.buildStartup;
      document.getElementById('site-content')?.removeAttribute('inert');
      window.dispatchEvent(new Event('portfolio:intro-skip'));
    }
  };
  const clear = () => {
    clearTimeout(watchdog);
    document.removeEventListener('click', skip);
    window.removeEventListener('portfolio:build-ready', clear);
    window.removeEventListener('error', fail, true);
    window.removeEventListener('unhandledrejection', fail);
  };
  const fail = () => {
    delete root.dataset.intro;
    delete root.dataset.buildStartup;
    document.getElementById('site-content')?.removeAttribute('inert');
    window.dispatchEvent(new Event('portfolio:intro-timeout'));
    clear();
  };
  const watchdog = setTimeout(fail, 12000);
  document.addEventListener('click', skip);
  window.addEventListener('portfolio:build-ready', clear);
  window.addEventListener('error', fail, true);
  window.addEventListener('unhandledrejection', fail);
})();`;
