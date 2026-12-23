import { withPageSharing } from '../lib/page-metadata';
import brand from '../refresh-data.json';
import {Header,Footer} from '../components';
import {RefreshServices} from '../refresh-experience';
export const metadata=withPageSharing({title:'Services',description:"Bring us the part of the website that needs attention. We connect thoughtful interface design with practical production, testing, and a clear handoff."}, '/services', {url:brand.servicesImage,alt:brand.servicesImageAlt});
export default function Services(){return <><Header/><main id="main-content"><RefreshServices/></main><Footer/></>;}
