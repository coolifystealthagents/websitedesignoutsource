import { withPageSharing } from '../../../lib/page-metadata';
import libraryData from '../../../library-data.json';
import { blogPosts } from "../../../data";
import { contentBlogPosts } from "../../../content-library";
import { BlogListing, PAGE_SIZE } from "../../blog-listing";
const allPosts = [
  ...contentBlogPosts,
  ...blogPosts.filter((p) => !contentBlogPosts.some((c) => c.slug === p.slug)),
];
export function generateStaticParams() {
  return Array.from(
    { length: Math.max(1, Math.ceil(allPosts.length / PAGE_SIZE)) },
    (_, i) => ({ page: String(i + 1) }),
  );
}
export async function generateMetadata({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const firstPage = page === '1';
  return withPageSharing({
    title: firstPage ? 'Blog' : `Blog - Page ${page}`,
    description: firstPage ? libraryData.blog.intro : `Website design outsourcing guides, page ${page}.`,
  }, firstPage ? '/blog' : `/blog/page/${page}`, { url: libraryData.blog.image, alt: libraryData.blog.alt });
}
export default async function NumberedBlogPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const n = Number(page);
  return <BlogListing page={n} />;
}
