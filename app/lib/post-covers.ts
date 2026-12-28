const covers: Record<string, string> = {
  'benefits-outsourcing-web-design': '/post-covers-v1/11622fbb5bbb16fb13.webp',
  'outsourcing-web-design': '/post-covers-v1/d769cb6478b0215d7e.webp',
  'web-development-outsourcing-companies': '/post-covers-v1/83dab413a854b9ea76.webp',
};

export function blogCover(slug: string) {
  return covers[slug];
}
