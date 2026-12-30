import "../typography.css";
import { withPageSharing } from '../lib/page-metadata';
import brand from '../refresh-data.json';
import {Header,Footer} from '../components';
import ServiceOverview from "./ServiceOverview";
export const metadata=withPageSharing({title:'Services',description:"Bring us the part of the website that needs attention. We connect thoughtful interface design with practical production, testing, and a clear handoff."}, '/services', {url:brand.servicesImage,alt:brand.servicesImageAlt});
export default function Services(){return <><Header/><main data-typography-page="services" id="main-content"><ServiceOverview/></main><Footer/></>;}
