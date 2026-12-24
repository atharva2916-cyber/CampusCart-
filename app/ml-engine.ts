/** Browser-safe inference from the reproducible synthetic benchmark. */
import artifact from "../ml/artifacts/models.json" with {type:"json"};
import type {Listing} from "./catalog";
type Linear={weights:number[];bias:number};
const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n));
export const modelVersion=artifact.version;
export function sigmoid(z:number){return 1/(1+Math.exp(-clamp(z,-40,40)))}
export function linearProbability(m:Linear,x:number[]){
 if (m.weights.length!==x.length||!x.every(Number.isFinite)) throw Error("Invalid model feature vector");
 return sigmoid(m.bias+m.weights.reduce((s,w,i)=>s+w*x[i],0))
}
export function pricePrediction(category:string,condition:string,original:number,mode:string,age:number){
 if(!Number.isFinite(original)||original<1||original>100000||!Number.isFinite(age)||age<0||age>120) return null;
 const ci=artifact.categories.indexOf(category),co=artifact.conditions.indexOf(condition);
 if(ci<0||co<0||!["Buy","Rent"].includes(mode))return null;
 const rent=mode==="Rent"?1:0;
 const [min,max]=artifact.price.bounds.original;
 const [ageMin,ageMax]=artifact.price.bounds.age;
 const clippedOriginal=clamp(original,min,max),clippedAge=clamp(age,ageMin,ageMax);
 const x=[...artifact.categories.map((_,i)=>i===ci?1:0),co,rent,clippedAge,Math.log1p(clippedOriginal)];
 let ratio=artifact.price.initial;
 for(const tree of artifact.price.trees){
  let ix=0;
  while(tree.left[ix]!==-1)ix=x[tree.feature[ix]]<=tree.threshold[ix]?tree.left[ix]:tree.right[ix];
  ratio+=artifact.price.learning_rate*tree.value[ix];
 }
 ratio=clamp(ratio,.012,.96);
 const value=clamp(ratio*original,1,original);
 const width=artifact.price.interval_ratio[rent?"1":"0"]*original;
 return {value,estimate:clamp(Math.round(value),1,original),low:clamp(Math.floor(value-width),1,original),high:clamp(Math.ceil(value+width),1,original),inDomain:original>=min&&original<=max&&age>=ageMin&&age<=ageMax};
}
export function rankingProbability(x:number[]){return linearProbability(artifact.ranking,x)}
export function rankScore(item:Listing,interests:Record<string,number>,saved:string[]){
 const hist=clamp(Number(interests[item.category])||0,0,1000);
 return rankingProbability([Math.log1p(hist),saved.includes(item.id)?1:0,clamp(1-item.price/Math.max(item.original,1),0,.8),Math.log1p(Math.max(item.price,1)),item.mode==="Rent"?1:0]);
}
export function anomalyProbability(x:number[]){return linearProbability(artifact.anomaly,x)}
export function listingReview(p:number,original:number,description:string,predicted:number){
 if(![p,original,predicted].every(Number.isFinite)||p<1||original<1||predicted<1)return null;
 const deviation=clamp(Math.abs(p-predicted)/predicted,0,2.5);
 const score=anomalyProbability([deviation,Math.log1p(clamp(description.trim().length,0,600)),clamp(p/original,.01,1)]);
 return {score,review:score>=artifact.anomaly.threshold,threshold:artifact.anomaly.threshold,
   reasons:[...(deviation>.5?["Price differs substantially from the synthetic estimate"]:[]),...(description.trim().length<40?["Description may need more product details"]:[])]};
}
