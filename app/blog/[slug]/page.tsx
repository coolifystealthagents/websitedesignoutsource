import { notFound } from 'next/navigation';
import { Header, Footer } from '../../components';
import { blogPosts } from '../../data';
import { contentBlogPosts } from '../../content-library';
import { withPageSharing } from '../../lib/page-metadata';
import { normalizePosts } from '../../library-normalize';
import { EditorialArticle, cleanVisibleText } from '../../editorial-system';
const baseUrl = 'https://websitedesignoutsource.com';

export function generateStaticParams() {
  return [...blogPosts.map((post) => ({ slug: post.slug })), ...contentBlogPosts.map((post) => ({ slug: post.slug }))];
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = contentBlogPosts.find((item) => item.slug === slug) || blogPosts.find((item) => item.slug === slug);
  if (!post) return {};
  const canonical = `${baseUrl}/blog/${post.slug}`;
  const generatedCovers: Record<string, string> = {
    'benefits-outsourcing-web-design': '/post-covers-v1/11622fbb5bbb16fb13.webp',
    'outsourcing-web-design': '/post-covers-v1/d769cb6478b0215d7e.webp',
    'web-development-outsourcing-companies': '/post-covers-v1/83dab413a854b9ea76.webp',
  };
  const [thumbnail] = normalizePosts([post]);
  const generatedCover = generatedCovers[slug];
  return withPageSharing({ title: cleanVisibleText(post.title), description: cleanVisibleText(post.excerpt) }, canonical, {
    url: generatedCover || thumbnail.image,
    alt: generatedCover ? cleanVisibleText(post.title) : thumbnail.imageAlt,
  }, 'article');
}
export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const contentPost = contentBlogPosts.find((item) => item.slug === slug);
  if (contentPost) return <><Header/><EditorialArticle post={contentPost} kind="Blog" canonical={`${baseUrl}/blog/${contentPost.slug}`}/><Footer hidePricing/></>;
  if (!blogPosts.some((item) => item.slug === slug)) notFound();
  notFound();
}
