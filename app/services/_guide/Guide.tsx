import {Header,Footer} from "../../components";
import type { Metadata } from "next";
import records from "./pages.json";
type Entry={title:string;description:string;url:string;hero:string;html:string};
export const serviceRecords:Record<string,Entry>=records;
export function serviceMeta(page:Entry):Metadata{return {title:{absolute:page.title+" | "+new URL(page.url).hostname.replace(/^www\./,"")},description:page.description,alternates:{canonical:page.url},openGraph:{title:page.title,description:page.description,url:page.url,images:[new URL(page.hero,page.url).href]}}}
export function ServiceGuide({page}:{page:Entry}){return <><link rel="stylesheet" href="/service-media/guide-v2.css"/><Header/><main id="main-content" className="service-experience" dangerouslySetInnerHTML={{__html:page.html}}/><Footer/></>;}
