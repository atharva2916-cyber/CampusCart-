import type {Listing} from "./catalog";
const aliases:Record<string,string[]>={calculator:["calculator","scientific"],book:["book","books","textbook","textbooks","notes","mathematics"],laptop:["laptop","computer"],phone:["phone","smartphone","mobile"],tablet:["tablet","ipad"],projector:["projector"],bottle:["bottle"],desk:["desk","table"],chair:["chair"],printer:["printer"],headphones:["headphone","headphones","headset"],coat:["coat","lab","laboratory"],bag:["backpack","bag"],lamp:["lamp","light"],shoes:["shoes","sneakers"],sports:["sports","racket","badminton"],bicycle:["bicycle","cycle","bike"]};
export function catalogueAnswer(q:string,items:Listing[]):string|null{
 const query=q.toLowerCase();
 if(/\b(how|what is|what does|why)\b/.test(query)&&!/(under|below|budget|find|show|recommend|looking for)/.test(query))return null;
 const shopping=/\b(find|show|looking for|search|recommend|need|under|below|budget|cheapest|available)\b/.test(query)||/\b(buy|rent) (a|an|some|books|calculator|laptop)\b/.test(query);
 if(!shopping)return null;
 const budget=query.match(/(?:under|below|up to|within|budget(?: of)?|less than|max(?:imum)?)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)(?:\.(\d+))?/i);
 const limit=budget?Number(budget[1].replace(/,/g,"")+(budget[2]?"."+budget[2]:"")):Infinity;
 const terms=Object.entries(aliases).filter(([,words])=>words.some(t=>new RegExp("\\b"+t+"\\b","i").test(query))).flatMap(([,words])=>words);
 const mode=/\brent\b/.test(query)?"Rent":/\bbuy\b/.test(query)?"Buy":null;
 const matches=items.filter(i=>!i.owned&&i.price<=limit&&(!mode||i.mode===mode)&&(!terms.length||terms.some(t=>new RegExp("\\b"+t+"\\b","i").test([i.title,i.category].join(" "))))).sort((a,b)=>a.price-b.price).slice(0,4);
 if(!terms.length&&!budget&&!mode)return "Tell me which product you need or your maximum budget. I search the actual sample CampusCart catalogue.";
 if(!matches.length)return "No matching sample listings are available for those filters. Try raising your budget or changing the product. I won’t invent unavailable items.";
 return "Matching sample CampusCart listings:\n"+matches.map(i=>"- "+i.title+" — ₹"+i.price.toLocaleString("en-IN")+(i.mode==="Rent"?"/day":"")+" ("+i.mode+", "+i.condition+")").join("\n")+"\nThese are illustrative listings from this demo catalogue. Open Discover to inspect them.";
}
