import { withPageSharing } from '../lib/page-metadata';
import libraryData from '../library-data.json';
import { BlogListing } from './blog-listing';
export const metadata=withPageSharing({title:'Blog',description:"Practical notes on briefs, interfaces, accessibility, and the details that turn a promising design into a better live website."}, '/blog', {url:libraryData.blog.image,alt:libraryData.blog.alt});
export default function Blog(){return <BlogListing/>;}
