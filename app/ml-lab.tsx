"use client";
import {useMemo,useState} from "react";
import {ChartNoAxesCombined,BrainCircuit,ShieldCheck,FlaskConical} from "lucide-react";
import metrics from "../ml/artifacts/metrics.json";
import {pricePrediction,listingReview,modelVersion} from "./ml-engine";
import {categories,money} from "./catalog";
const percent=(n:number)=>(n*100).toFixed(1)+"%";
const num=(n:number)=>n.toFixed(3);
export default function MLLab(){
 const [category,setCategory]=useState("Books & notes"),[condition,setCondition]=useState("Good"),[mode,setMode]=useState("Buy"),[age,setAge]=useState(12),[original,setOriginal]=useState(1000),[asking,setAsking]=useState(500),[desc,setDesc]=useState("Well maintained sample item with clear condition notes.");
 const price=useMemo(()=>pricePrediction(category,condition,original,mode,age),[category,condition,original,mode,age]);
 const review=price?listingReview(asking,original,desc,price.value):null;
 return <section className="subpage ml-lab">
 <div className="eyebrow">MODEL EVALUATION · REPRODUCIBLE EXPERIMENTS</div><h1>CampusCart ML Lab.</h1><p>Explore the trained models, compare measured baselines, and test an item. No private records or paid AI services are required.</p>
 <div className="lab-notice"><FlaskConical size={20}/><div><b>Synthetic-data benchmark only</b><p>These models simulate resale and engagement behavior. Reported results are held-out synthetic data, not real-campus performance. The listing anomaly score is advisory, never a fraud verdict or an identity decision.</p></div></div>
 <div className="lab-grid">
 <article className="lab-card"><ChartNoAxesCombined/><h3>Price regression</h3><small>Gradient boosting · {metrics.price.test} test rows</small><strong>{money(Math.round(metrics.price.trained.mae_inr))}</strong><p>Mean absolute error · baseline {money(Math.round(metrics.price.baseline.mae_inr))}</p><div className="lab-bar"><i style={{width:percent(Math.min(1,metrics.price.trained.mae_inr/metrics.price.baseline.mae_inr))}}/></div><p>R² {num(metrics.price.trained.r2)} · interval coverage {percent(metrics.price.test_interval_coverage)}</p></article>
 <article className="lab-card"><BrainCircuit/><h3>Preference ranking</h3><small>Logistic regression · {metrics.ranking.test_users} held-out users</small><strong>{num(metrics.ranking.trained.ndcg_at_5)}</strong><p>NDCG@5 · baseline {num(metrics.ranking.baseline.ndcg_at_5)}</p><div className="lab-bar"><i style={{width:percent(metrics.ranking.trained.ndcg_at_5)}}/></div><p>ROC-AUC {num(metrics.ranking.trained.roc_auc)} · MRR {num(metrics.ranking.trained.mrr)}</p></article>
 <article className="lab-card"><ShieldCheck/><h3>Listing anomaly triage</h3><small>Logistic regression · {metrics.anomaly.test} test rows</small><strong>{num(metrics.anomaly.trained.average_precision)}</strong><p>Average precision · baseline {num(metrics.anomaly.baseline.average_precision)}</p><div className="lab-bar"><i style={{width:percent(metrics.anomaly.trained.average_precision)}}/></div><p>Precision {percent(metrics.anomaly.trained.precision)} · recall {percent(metrics.anomaly.trained.recall)}</p></article>
 </div>
 <div className="lab-playground"><div><h2>Try the price model</h2><p>Change the features to see the actual exported gradient-boosting model run in your browser.</p><div className="lab-fields">
 <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Condition<select value={condition} onChange={e=>setCondition(e.target.value)}>{["Like new","Good","Fair"].map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Listing type<select value={mode} onChange={e=>setMode(e.target.value)}><option>Buy</option><option>Rent</option></select></label>
 <label>Age in months<input type="number" min={0} max={72} value={age} onChange={e=>setAge(Number(e.target.value))}/></label>
 <label>Original price (₹)<input type="number" min={100} max={30000} value={original} onChange={e=>setOriginal(Number(e.target.value))}/></label>
 <label>Asking price (₹)<input type="number" min={1} max={100000} value={asking} onChange={e=>setAsking(Number(e.target.value))}/></label>
 <label className="lab-wide">Sample description<textarea value={desc} maxLength={600} onChange={e=>setDesc(e.target.value)}/></label></div></div>
 <div className="lab-result"><span>Predicted {mode==="Rent"?"daily rental":"resale"} price</span>{price?<><strong>{money(price.estimate)}</strong><p>Estimated interval: {money(price.low)}–{money(price.high)}</p><p>{price.inDomain?"Synthetic conformal interval; not a guaranteed market range.":"Outside training range. Treat this estimate as unreliable."}</p></>:<p>Enter valid product details.</p>}
 {review&&<><hr/><b>{review.review?"Check listing details":"No review prompt from model"}</b><p>{review.reasons.join(". ")||"The sample model inspected price deviation and description length."}</p><p>Advisory score: {percent(review.score)}. Not a probability of fraud.</p></>}
 <small>Model bundle: {modelVersion}</small></div></div>
 <p className="lab-footer">The training script, generated datasets, evaluation JSON, test fixtures and technical model cards are included in the project source.</p>
 </section>
}
