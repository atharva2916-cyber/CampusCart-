import { NextResponse } from "next/server";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { workspaces } from "../../../db/schema";
import { eq, and } from "drizzle-orm";
import { blank, seed, categories, images, active, type Workspace, type Listing, type Order } from "../../catalog";
import {sixMonthExpiry,nextOrderStatus,validSyntheticDomain,validSyntheticId} from "../../workspace-rules";
export const dynamic = "force-dynamic";
const response=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}});
async function load(id:string){const row=await getDb().select().from(workspaces).where(eq(workspaces.userId,id)).get();return {state:row?{...structuredClone(blank),...JSON.parse(row.state)} as Workspace:structuredClone(blank),revision:row?.updatedAt??null}}
const publicState=(w:Workspace)=>({...w,institutions:w.institutions.map(c=>({...c,rosterCount:c.roster.length,roster:[]}))});
const syntheticDomain=validSyntheticDomain;
const syntheticId=validSyntheticId;
const syntheticEmail=(s:string,domain:string)=>/^[a-z0-9._+-]+@[a-z0-9.-]+$/.test(s)&&s.endsWith("@"+domain);
async function fingerprint(userId:string,partnerId:string,id:string,email:string){
 const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify([userId,partnerId,id,email])));
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,"0")).join("");
}
export async function GET(){const user=await getChatGPTUser();if(!user)return response({error:"Sign in required."},401);try{return response({state:publicState((await load(user.userId)).state),name:user.fullName||"Student",mode:"sandbox"})}catch{return response({error:"Workspace storage unavailable."},503)}}
export async function POST(req:Request){
const user=await getChatGPTUser();if(!user)return response({error:"Sign in required."},401);
if(req.headers.get("origin")&&new URL(req.url).origin!==req.headers.get("origin"))return response({error:"Invalid origin."},403);
try{
 if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return response({error:"Expected JSON."},415);
 const size=Number(req.headers.get("content-length")||0);if(size>131072)return response({error:"Request too large."},413);
 const reader=req.body?.getReader();if(!reader)return response({error:"Missing request body."},400);const chunks:Uint8Array[]=[];let totalBytes=0;while(true){const {done,value}=await reader.read();if(done)break;totalBytes+=value.byteLength;if(totalBytes>131072){await reader.cancel();return response({error:"Request too large."},413)}chunks.push(value)}const bytes=new Uint8Array(totalBytes);let pos=0;for(const c of chunks){bytes.set(c,pos);pos+=c.byteLength}let raw:unknown;try{raw=JSON.parse(new TextDecoder().decode(bytes))}catch{return response({error:"Malformed JSON."},400)};if(!raw||typeof raw!=="object"||Array.isArray(raw))return response({error:"Invalid request."},400);const body=raw as Record<string,any>;const {state:w,revision}=await load(user.userId);const now=Date.now();const action=String(body.action);const items=[...seed,...w.listings];
 const find=(id:string)=>items.find(x=>x.id===id);const fail=(error:string)=>response({error},400);
 const str=(s:unknown,max=100)=>typeof s==="string"?s.trim().slice(0,max):"";
 if(action==="partner_create"){
  const name=str(body.name,120),domain=str(body.domain,100).toLowerCase();
  if(!name||!syntheticDomain(domain))return fail("Use a college name and synthetic email domain ending in .test or .invalid.");
  if(w.institutions.length>=15)return fail("Pilot limit: 15 institutions.");
  if(w.institutions.some(c=>c.domain===domain))return fail("An institution already uses that domain.");
  w.institutions.push({id:crypto.randomUUID(),name,domain,created:now,roster:[],rosterCount:0});
 }else if(action==="roster_import"){
  const c=w.institutions.find(x=>x.id===body.institutionId);if(!c)return fail("Select an institution in your workspace.");
  if(!Array.isArray(body.rows)||body.rows.length<1||body.rows.length>500)return fail("Import 1–500 sample roster rows.");
  const pairs: {id:string;email:string}[]=[];
  for(const row of body.rows){const id=str(row?.id,50).toUpperCase(),email=str(row?.email,120).toLowerCase();
   if(!syntheticId(id)||!syntheticEmail(email,c.domain))return fail("Use DEMO- student IDs and sample emails at "+c.domain+". No real student records.");
   pairs.push({id,email});
  }
  const entries=await Promise.all(pairs.map(p=>fingerprint(user.userId,c.id,p.id,p.email)));
  const combined=[...new Set([...c.roster,...entries])];if(combined.length>500)return fail("Pilot roster limit: 500 unique entries.");
  c.roster=combined;c.rosterCount=combined.length;
 }else if(action==="roster_clear"){
  const c=w.institutions.find(x=>x.id===body.institutionId);if(!c)return fail("Institution not found.");c.roster=[];c.rosterCount=0;
  if(w.profile?.institutionId===c.id){w.profile.verifiedAt=null;w.profile.expiresAt=null;w.profile.rosterMatched=false;}
 }else if(action==="verify"){
  const name=str(body.name,80),campus=str(body.campus,100);if(!name||!campus||!["email","id"].includes(body.method)||body.consent!==true)return fail("Complete the sample student verification form.");
  if(body.method==="id"&&body.imageReady!==true)return fail("Select a sample ID image and check image quality.");
  const institutionId=str(body.institutionId,80);
  let institution: Workspace["institutions"][number]|undefined;
  if(institutionId){
   institution=w.institutions.find(c=>c.id===institutionId);if(!institution)return fail("Institution is not registered in your private pilot.");
   const id=str(body.demoId,50).toUpperCase(),email=str(body.demoEmail,120).toLowerCase();
   if(!syntheticId(id)||!syntheticEmail(email,institution.domain))return fail("Enter a DEMO- student ID and sample institutional email.");
   const hash=await fingerprint(user.userId,institution.id,id,email);
   if(!institution.roster.includes(hash))return fail("Sample student was not found in that institution's roster. Check the exact ID and email or ask the institution to update the roster.");
  }
  const expiry=sixMonthExpiry(now);
  // Private pilot only. Image-quality flags and model output are NOT an identity decision.
  w.profile={name,campus:institution?.name||campus,method:body.method,verifiedAt:now,expiresAt:expiry,feePaid:w.profile?.feePaid||false,institutionId:institution?.id,rosterMatched:!!institution,imageScreening:body.method==="id"?"Sample image supplied; authentic identity unverified":"No image screening"};
 }else if(action==="fee"){
  if(!w.profile?.verifiedAt||!w.profile.expiresAt||w.profile.expiresAt<now)return fail("Complete sample student verification first.");
  w.profile.feePaid=true;
 }else if(action==="save"){const item=find(body.id);if(!item)return fail("Item not found.");w.saved=w.saved.includes(item.id)?w.saved.filter(x=>x!==item.id):[...w.saved,item.id];w.interests[item.category]=(w.interests[item.category]||0)+2;
 }else if(action==="view"){const item=find(body.id);if(item)w.interests[item.category]=(w.interests[item.category]||0)+1;
 }else if(action==="list"){
  if(!active(w))return fail("Active student membership required.");
  const title=str(body.title,100),category=str(body.category),price=Number(body.price),original=Number(body.original),condition=str(body.condition),description=str(body.description,600),mode=body.mode,ageMonths=Number(body.age??12);
  if(!title||!categories.slice(1).includes(category as any)||!Number.isFinite(price)||price<1||price>100000||!Number.isFinite(original)||original<price||original>100000||!["Like new","Good","Fair"].includes(condition)||!["Buy","Rent"].includes(mode)||!description||!Number.isInteger(ageMonths)||ageMonths<0||ageMonths>72)return fail("Check all listing details, age and prices.");
  if(w.listings.length>=50)return fail("Sandbox listing limit reached.");
  const l:Listing={id:crypto.randomUUID(),title,category,price,original,condition,description,mode,seller:w.profile!.name,campus:w.profile!.campus,image:images[category],ageMonths,created:now,owned:true};w.listings=[l,...w.listings];
 }else if(action==="delete"){const l=w.listings.find(x=>x.id===body.id);if(!l)return fail("Listing not found.");w.listings=w.listings.filter(x=>x.id!==l.id);w.saved=w.saved.filter(x=>x!==l.id);
 }else if(action==="reserve"){
  if(!active(w))return fail("Verify your student membership and complete the sample fee first.");
  const l=find(body.id);if(!l||l.owned)return fail("This listing cannot be reserved.");
  if(w.orders.some(o=>o.listing.id===l.id&&o.status!=="cancelled"&&o.status!=="returned"))return fail("You already have an order for this item.");
  const days=l.mode==="Rent"?Math.max(1,Math.min(30,Math.floor(Number(body.days)||1))):1;const total=l.price*days;const o:Order={id:crypto.randomUUID(),listing:l,status:"reserved",created:now,total,commission:Math.round(total*0.075*100)/100,days};w.orders.unshift(o);w.interests[l.category]=(w.interests[l.category]||0)+4;
 }else if(["received","release","cancel","return"].includes(action)){
  const o=w.orders.find(x=>x.id===body.id);if(!o)return fail("Order not found.");
  const next=nextOrderStatus(o.status,action,o.listing.mode);if(!next)return fail("This action is not available at the current order stage.");o.status=next;
 }else if(action==="message"){
  if(!active(w))return fail("Active student membership required.");
  const item=find(body.id);const message=str(body.text,500);if(!item||!message)return fail("Enter a message.");w.messages.unshift({id:crypto.randomUUID(),listingId:item.id,text:message,created:now});w.messages=w.messages.slice(0,200);
 }else return fail("Unknown action.");
 // Optimistic workspace revision: avoid silently overwriting concurrent requests.
 const updatedAt=Math.max(now,(revision??0)+1), serialized=JSON.stringify(w), db=getDb();
 const changed=revision===null
   ?await db.insert(workspaces).values({userId:user.userId,state:serialized,updatedAt}).onConflictDoNothing().returning({userId:workspaces.userId})
   :await db.update(workspaces).set({state:serialized,updatedAt}).where(and(eq(workspaces.userId,user.userId),eq(workspaces.updatedAt,revision))).returning({userId:workspaces.userId});
 if(changed.length!==1)return response({error:"Your workspace changed in another request. Refresh and try again."},409);
 return response({state:publicState(w)});
}catch(e){return response({error:"Unable to update workspace. Please try again."},500)}}
