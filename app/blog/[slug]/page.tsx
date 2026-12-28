import { notFound } from 'next/navigation';
import { Header, Footer } from '../../components';
import { blogPosts } from '../../data';
import { contentBlogPosts } from '../../content-library';
import { blogCover } from '../../lib/post-covers';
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
  const [thumbnail] = normalizePosts([post]);
  const generatedCover = blogCover(slug);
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
