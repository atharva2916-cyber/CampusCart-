import {rankScore} from "./ml-engine.ts";
export const categories = ["All items","Books & notes","Electronics","Lab essentials","Fashion","Hostel & home","Sports","Other"] as const;
export type Listing = {id:string; title:string; category:string; price:number; original:number; condition:string; campus:string; seller:string; image:string; mode:"Buy"|"Rent"; description:string; created:number; ageMonths?:number; owned?:boolean};
export const seed: Listing[] = [
{id:"b1",title:"Engineering Mathematics – Set",category:"Books & notes",price:480,original:1150,condition:"Good",campus:"MUSE • Manasagangotri",seller:"Aditya R.",image:"/images/books.jpg",mode:"Buy",description:"A well-kept set of engineering mathematics textbooks. A few useful pencil annotations, perfect for semester revision.",created:8},
{id:"b2",title:"Casio Scientific Calculator",category:"Electronics",price:650,original:1195,condition:"Like new",campus:"MUSE • Manasagangotri",seller:"Nisha K.",image:"/images/calculator.jpg",mode:"Buy",description:"Reliable scientific calculator, tested and ready for your next exam. Includes protective cover.",created:7},
{id:"b3",title:"White Cotton Lab Coat",category:"Lab essentials",price:250,original:650,condition:"Good",campus:"University of Mysore",seller:"Rohan S.",image:"/images/coat.jpg",mode:"Buy",description:"Clean, gently used white cotton lab coat. Medium size; suitable for practical classes.",created:6},
{id:"b4",title:"Classic Leather Backpack",category:"Fashion",price:899,original:2200,condition:"Like new",campus:"MUSE • Manasagangotri",seller:"Meera P.",image:"/images/bag.jpg",mode:"Buy",description:"Timeless brown leather-look backpack with a padded laptop compartment and lots of storage.",created:5},
{id:"b5",title:"Wireless Over-Ear Headphones",category:"Electronics",price:1200,original:2499,condition:"Good",campus:"University of Mysore",seller:"Kiran M.",image:"/images/headphones.jpg",mode:"Buy",description:"Comfortable wireless headphones, fully functional. Includes charging cable.",created:4},
{id:"b6",title:"Adjustable Study Lamp",category:"Hostel & home",price:350,original:799,condition:"Good",campus:"MUSE • Manasagangotri",seller:"Ananya B.",image:"/images/lamp.jpg",mode:"Buy",description:"A compact adjustable desk lamp for late-night studying and hostel rooms.",created:3},
{id:"b7",title:"Cream Campus Sneakers",category:"Fashion",price:750,original:1800,condition:"Good",campus:"University of Mysore",seller:"Vishal D.",image:"/images/shoes.jpg",mode:"Buy",description:"Classic cream sneakers, lightly worn. Size UK 8.",created:2},
{id:"b8",title:"Badminton Racket Pair",category:"Sports",price:90,original:900,condition:"Good",campus:"MUSE • Manasagangotri",seller:"Shreya N.",image:"/images/racket.jpg",mode:"Rent",description:"Two rackets available to rent for campus games. Price per day; agree pickup and return before reserving.",created:1}
];
export const images:Record<string,string>={"Books & notes":"/images/books.jpg","Electronics":"/images/calculator.jpg","Lab essentials":"/images/coat.jpg","Fashion":"/images/bag.jpg","Hostel & home":"/images/lamp.jpg","Sports":"/images/racket.jpg","Other":"/images/study.jpg"};
export type Profile={name:string;campus:string;method:"email"|"id";verifiedAt:number|null;expiresAt:number|null;feePaid:boolean;institutionId?:string;rosterMatched?:boolean;imageScreening?:string};
export type Order={id:string;listing:Listing;status:"reserved"|"received"|"released"|"cancelled"|"returned";created:number;total:number;commission:number;days:number};
export type Institution={id:string;name:string;domain:string;created:number;rosterCount:number;roster:string[]};
export type Workspace={profile:Profile|null;listings:Listing[];saved:string[];orders:Order[];interests:Record<string,number>;messages:{id:string;listingId:string;text:string;created:number}[];institutions:Institution[]};
export const blank: Workspace={profile:null,listings:[],saved:[],orders:[],interests:{},messages:[],institutions:[]};
export const active=(w:Workspace)=>!!(w.profile?.feePaid&&w.profile.expiresAt&&w.profile.expiresAt>Date.now());
export const money=(n:number)=>"₹"+n.toLocaleString("en-IN",{maximumFractionDigits:2});
export function rank(items:Listing[],interests:Record<string,number>,saved:string[]){
 // Content-based nearest-neighbour scoring: category preference vectors plus a small cold-start prior.
 return [...items].sort((a,b)=>rankScore(b,interests,saved)-rankScore(a,interests,saved)||b.created-a.created);
}
export function score(x:Listing,interests:Record<string,number>,saved:string[]){
 return 2*Math.log1p(interests[x.category]||0)+(saved.includes(x.id)?0.35:0)+0.4*(x.original>x.price?1-x.price/x.original:0)+x.created/1e15;
}
export function estimate(category:string,condition:string,original:number,mode:string){
 const peers=seed.filter(x=>x.category===category&&x.mode===mode);
 const ratios=peers.map(x=>x.price/x.original).sort((a,b)=>a-b);
 const ratio=ratios.length?ratios[Math.floor(ratios.length/2)]:mode==="Rent"?0.1:0.5;
 const adjustment=condition==="Like new"?1.15:condition==="Fair"?0.75:1;
 return Math.max(10,Math.round(original*ratio*adjustment/10)*10);
}
