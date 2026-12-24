import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata:Metadata={title:"CampusCart | The campus exchange",description:"A student-only campus resale and rental marketplace.",manifest:"/manifest.webmanifest",icons:{icon:"/favicon.svg"},appleWebApp:{capable:true,statusBarStyle:"default",title:"CampusCart"}};
export const viewport:Viewport={themeColor:"#152f27",width:"device-width",initialScale:1};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
