const configuredEndpoint = import.meta.env.VITE_BACKEND_ENDPOINT?.trim();
const localEndpoint = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i.test(configuredEndpoint || '');
const resolvedEndpoint = (
  import.meta.env.PROD && (!configuredEndpoint || localEndpoint)
    ? 'https://spa-pet-booking-system.onrender.com/api'
    : configuredEndpoint || 'http://localhost:8080/api'
).replace(/\/+$/, '');
const BACKEND_ENDPOINT = new URL(resolvedEndpoint, window.location.origin).pathname === '/'
  ? `${resolvedEndpoint}/api`
  : resolvedEndpoint;
const BACKEND_ORIGIN = new URL(BACKEND_ENDPOINT, window.location.origin).origin;
const GOOGLE_OAUTH_CLIENT_ID = import.meta.env.VITE_GOOGLE_OAUTH_CLIENT_ID;

export { BACKEND_ENDPOINT, BACKEND_ORIGIN, GOOGLE_OAUTH_CLIENT_ID };
