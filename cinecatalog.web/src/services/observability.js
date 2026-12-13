// Somente eventos manuais em telas públicas. Não enviamos a URL, o texto do erro ou dados da conta.
const dsn = import.meta.env.VITE_SENTRY_DSN;
const key = import.meta.env.VITE_POSTHOG_KEY;
let active = false;
let analytics;
let errors;

export function observePublicPage(path, consent) {
  if (!['/', '/catalogo'].includes(path) || !consent()) return;
  const screen = path === '/' ? 'home' : 'catalog';
  active = true;
  const allowed = () => active && consent() && location.pathname === path && !location.search;
  if (key) {
    import('posthog-js').then(({ default: posthog }) => {
      if (!allowed()) return;
      analytics ??= posthog.init(key, {
        api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com',
        persistence: 'memory', person_profiles: 'never', autocapture: false,
        opt_out_useragent_filter: import.meta.env.DEV && import.meta.env.MODE === 'e2e',
        capture_pageview: false, capture_pageleave: false, disable_session_recording: true,
        disable_surveys: true, disable_external_dependency_loading: true, disable_remote_config: true,
        advanced_disable_flags: true, request_batching: false, ip: false,
        before_send(event) {
          if (event?.event !== 'public_screen' || !active || !consent() || location.search) return null;
          const { distinct_id, screen, token, $insert_id } = event.properties;
          return { event: event.event, properties: { distinct_id, screen, token, $insert_id } };
        },
      }, 'cinecatalog');
      analytics?.capture('public_screen', { screen });
    }).catch(() => {});
  }
  if (dsn) {
    import('@sentry/react').then(sentry => {
      if (!allowed() || errors) return;
      sentry.init({
        dsn, sendDefaultPii: false, defaultIntegrations: false, sendClientReports: false,
        beforeSend(event) {
          if (!active || !consent() || location.search || !['/', '/catalogo'].includes(location.pathname)) return null;
          return { event_id: event.event_id, timestamp: event.timestamp, level: 'error',
            message: 'Falha ao renderizar página pública', tags: { screen: location.pathname === '/' ? 'home' : 'catalog' } };
        },
      });
      errors = sentry;
    }).catch(() => {});
  }
  return () => { active = false; };
}

export function reportPageError() {
  if (active) errors?.captureMessage('Falha ao renderizar página pública', 'error');
}
