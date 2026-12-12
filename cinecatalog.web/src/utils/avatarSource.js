// Só os caminhos de foto gerados pela API usam a origem de VITE_API_URL; as fotos antigas mantêm seu endereço.
export function avatarSource(url) {
  if (!url) return '/images/avatars/default-avatar.png';
  const api=import.meta.env.VITE_API_URL;
  return api && url.startsWith('/api/profiles/') ? new URL(url,new URL(api,window.location.origin)).href : url;
}
