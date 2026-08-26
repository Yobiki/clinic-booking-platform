import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ScrollProgress from '../components/ScrollProgress'
export default function SiteLayout(){return <><ScrollProgress/><Navbar/><main><Outlet/></main><Footer/></>}
