/** Pure, tested transaction and membership rules shared by API and tests. */
export function sixMonthExpiry(now:number){
 const d=new Date(now);const day=d.getUTCDate();
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+6);
 const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
 d.setUTCDate(Math.min(day,last));
 return d.getTime();
}
export type OrderStatus="reserved"|"received"|"released"|"cancelled"|"returned";
export function nextOrderStatus(status:OrderStatus,action:string,mode:"Buy"|"Rent"):OrderStatus|null{
 if(status==="reserved"&&action==="received")return "received";
 if(status==="received"&&action==="release")return "released";
 if(status==="reserved"&&action==="cancel")return "cancelled";
 if(status==="released"&&action==="return"&&mode==="Rent")return "returned";
 return null;
}
export function validSyntheticDomain(s:string){return /^[a-z0-9][a-z0-9.-]*\.(test|invalid)$/.test(s)}
export function validSyntheticId(s:string){return /^DEMO-[A-Z0-9-]{2,40}$/.test(s)}
