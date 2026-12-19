// Keep public assets inside the Vite deployment base (including GitHub Pages).
export function assetUrl(path){
 const base=import.meta.env?.BASE_URL || '/';
 return `${base}${path.replace(/^\/+/, '')}`;
}
