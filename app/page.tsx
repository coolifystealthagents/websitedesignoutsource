import { withPageSharing } from './lib/page-metadata';
import {Header,Footer} from './components';
import { RefreshHome } from './refresh-experience';
export const metadata=withPageSharing({}, '/');
export default function Home(){return <><Header/><main id="main-content"><RefreshHome/></main><Footer/></>;}
