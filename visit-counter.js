(() => {
  'use strict';

  const container = document.querySelector('[data-visit-counter]');
  if (!container || container.dataset.started) return;
  container.dataset.started = 'true';

  const status = container.querySelector('[data-counter-status]');
  const image = container.querySelector('[data-counter-image]');
  const publicPages = new Set([
    '/west-care-guide/',
    '/west-care-guide/index.html',
    '/west-care-guide/result.html',
    '/west-care-guide/combined.html'
  ]);

  // Only this published website contributes to the shared total. Local copies,
  // previews and the separate Dongshi site must never inflate this counter.
  if (location.hostname !== 'cychang27.github.io' || !publicPages.has(location.pathname)) {
    status.textContent = window.CareLang ? CareLang.t('正式網站啟用統計') : '正式網站啟用統計';
    return;
  }

  const unavailable = () => {
    image.hidden = true;
    status.hidden = false;
    status.textContent = window.CareLang ? CareLang.t('統計暫時無法顯示') : '統計暫時無法顯示';
  };
  const timeout = setTimeout(unavailable, 12000);
  image.addEventListener('load', () => {
    clearTimeout(timeout);
    status.hidden = true;
    image.hidden = false;
  }, { once: true });
  image.addEventListener('error', () => {
    clearTimeout(timeout);
    unavailable();
  }, { once: true });

  // One request per page load, one shared server-side counter, no local count,
  // cookies, query parameters, selected care needs or referring URL supplied.
  // Do not add another badge or automatic retry: each request is a counted view.
  image.referrerPolicy = 'no-referrer';
  image.src = 'https://hits.sh/cychang27.github.io/west-care-guide.svg?view=total&style=flat-square&label=Views&color=19705f&labelColor=29474e';
})();
