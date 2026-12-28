import sources from './responsive-photos.json';

const responsiveSources: Record<string, string> = sources;

export function responsivePhoto(src: string, sizes: string) {
  const srcSet = responsiveSources[src];
  return srcSet ? { src, srcSet, sizes } : { src };
}
