const assets = import.meta.glob('../models/**/*.{step,stp,STEP,STP,glb}', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});

export function getModelUrl(directory, filename) {
  const name = filename.replace(/\.(stp|step|glb)$/i, '');
  const exact = assets[`../models/${directory}/${filename}`];
  if (exact) return exact;
  for (const extension of ['step', 'stp', 'STEP', 'STP']) {
    const url = assets[`../models/${directory}/${name}.${extension}`];
    if (url) return url;
  }
  return null;
}

export function getPreviewUrl(directory, filename) {
  return assets[`../models/${directory}/${filename}`] ?? null;
}
