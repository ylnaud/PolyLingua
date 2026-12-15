// Portada de cada idioma DE PÁGINA (interfaz), no del idioma que se aprende.
// Español vive en la raíz; English y Deutsch tienen su propia portada/catálogo.
// Usar siempre esto para logo e «Inicio/Home/Start»: enlazar a `/` desde
// /en/... o /de/... expulsaba al usuario a la portada española y perdía el
// idioma que había elegido en el selector.
export function pageHomeHref(userLang: string): string {
  if (userLang === 'en') return '/en/';
  if (userLang === 'de') return '/de/';
  return '/';
}

export function isPageHome(pathname: string, userLang: string): boolean {
  return pathname === pageHomeHref(userLang);
}
