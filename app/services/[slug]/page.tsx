import {notFound} from 'next/navigation';
import {ServiceDetail} from '../../inner-pages';
import data from '../../refresh-data.json';
import {fleetServices} from '../../fleet-content';
import {serviceDetails} from '../../service-details';
import {Header,Footer} from '../../components';
function originalParams(){return fleetServices.map(x=>({slug:x.slug}))}
async function originalMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const v=data.services.find(x=>x.slug===slug);if(!v)return {};return {title:v.title,description:v.description,alternates:{canonical:'https://websitedesignoutsource.com/services/'+slug},openGraph:{title:v.title,description:v.description,images:[{url:v.image,alt:v.alt}]}}}
async function OriginalService({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const v=fleetServices.find(x=>x.slug===slug),b=serviceDetails[slug];if(!v||!b)notFound();const content={slug,audience:[b.audience],problem:b.problem,inputs:b.inputs,work:b.work,outputs:b.deliverables,controls:b.controls,boundaries:b.boundaries,scenarios:b.scenarios,workflow:[],faqs:b.faqs.map(([question,answer])=>({question,answer}))};
const display=data.services.find(x=>x.slug===slug)!;const schema={'@context':'https://schema.org','@type':'Service',name:display.title,description:display.description,url:'https://websitedesignoutsource.com/services/'+slug,provider:{'@type':'Organization',name:data.brand}};
return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/><Header/><main id="main-content"><ServiceDetail content={content}/></main><Footer/></>}
import {serviceRecords,serviceMeta,ServiceGuide} from "../_guide/Guide";
type ServiceProps=Parameters<typeof OriginalService>[0];
export async function generateStaticParams(){const previous=await originalParams();return [...new Set([...previous.map(item=>item.slug),...Object.keys(serviceRecords)])].map(slug=>({slug}));}
export async function generateMetadata(props:ServiceProps){const {slug}=await props.params;return Object.prototype.hasOwnProperty.call(serviceRecords,slug)?serviceMeta(serviceRecords[slug]):originalMetadata(props);}
export default async function PublishedService(props:ServiceProps){const {slug}=await props.params;return Object.prototype.hasOwnProperty.call(serviceRecords,slug)?<ServiceGuide page={serviceRecords[slug]}/>:OriginalService(props);}
