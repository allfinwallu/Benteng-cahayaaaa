const assets={};
export function assetUrl(path){const root=document.querySelector('meta[name=mable-asset-root]')?.content;return root&&assets[path]?new URL(assets[path],root).href:new URL(path,import.meta.url).href;}
