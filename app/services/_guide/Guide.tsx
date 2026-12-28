import { responsivePhoto } from '../../lib/responsive-photos';
import {Header,Footer} from "../../components";
import type { Metadata } from "next";
import records from "./pages.json";
type Entry={title:string;description:string;url:string;hero:string;html:string};
export const serviceRecords:Record<string,Entry>=records;
export function serviceMeta(page:Entry):Metadata{return {title:{absolute:page.title+" | "+new URL(page.url).hostname.replace(/^www\./,"")},description:page.description,alternates:{canonical:page.url},openGraph:{title:page.title,description:page.description,url:page.url,images:[new URL(page.hero,page.url).href]}}}
export function ServiceGuide({page}:{page:Entry}){
 const html = page.html.replace(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/g, (tag, src: string) => {
   if (/\bsrcset=/.test(tag)) return tag;
   const { srcSet, sizes } = responsivePhoto(src, '(max-width: 760px) calc(100vw - 36px), (max-width: 1100px) 46vw, 560px');
   return srcSet ? tag.replace(/\s*\/?>$/, ` srcset="${srcSet}" sizes="${sizes}" />`) : tag;
 });
 return <><link rel="stylesheet" href="/service-media/guide17.css?v=8e8d03ebfac3"/><Header/><main id="main-content" className="vc-ledger" dangerouslySetInnerHTML={{__html:html}}/><Footer/></>;}
