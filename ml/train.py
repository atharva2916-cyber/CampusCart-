"""Reproducible synthetic benchmark. No real student, transaction or fraud data."""
from __future__ import annotations
import csv, json, math, hashlib, platform
from pathlib import Path
import numpy as np
import sklearn
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, roc_auc_score, average_precision_score, precision_score, recall_score, f1_score, ndcg_score
from sklearn.model_selection import train_test_split, GroupShuffleSplit
from sklearn.preprocessing import StandardScaler

ROOT=Path(__file__).resolve().parent
DATA=ROOT/'data'; ART=ROOT/'artifacts'
DATA.mkdir(exist_ok=True); ART.mkdir(exist_ok=True)
SEED=42
rng=np.random.default_rng(SEED)
CATEGORIES=['Books & notes','Electronics','Lab essentials','Fashion','Hostel & home','Sports','Other']
CONDITIONS=['Fair','Good','Like new']
def sig(z): return 1/(1+np.exp(-np.clip(z,-40,40)))
def save_csv(name,header,rows):
    p=DATA/name
    with p.open('w',newline='',encoding='utf-8') as f:
        wr=csv.writer(f);wr.writerow(header);wr.writerows(rows)
    return hashlib.sha256(p.read_bytes()).hexdigest()
def clean(x): return round(float(x),6)
def reg_metrics(y,p):
    return {"mae_inr":clean(mean_absolute_error(y,p)),"rmse_inr":clean(mean_squared_error(y,p)**.5),"r2":clean(r2_score(y,p))}
def export_lr(model,scaler):
    # Fold standardization into weights; inference uses raw features.
    coef=model.coef_[0]/scaler.scale_
    intercept=model.intercept_[0]-float(np.dot(coef,scaler.mean_))
    return {"weights":coef.tolist(),"bias":float(intercept)}
def train_lr(X,y):
    sc=StandardScaler().fit(X); m=LogisticRegression(max_iter=250,random_state=SEED).fit(sc.transform(X),y)
    return m,sc
def predict_lr(x,m,sc): return m.predict_proba(sc.transform(x))[:,1]

# A synthetic price mechanism, not a claim about actual resale behavior.
n=7200
cat=rng.integers(0,len(CATEGORIES),n); condition=rng.integers(0,3,n)
rent=rng.binomial(1,.28,n); age=rng.integers(0,73,n)
original=np.rint(np.exp(rng.uniform(np.log(100),np.log(30000),n))).astype(int)
base=np.array([.70,.82,.68,.61,.68,.73,.65])[cat]
cond=np.array([.70,.88,1.00])[condition]
ratio_buy=base*cond*np.exp(-age*(.009+.010*(cat==1))) + .025*np.sin(age/8) + .022*np.log1p(original/2000)
ratio_rent=(.075+.017*(cat==1)+.013*(cat==5))*cond*np.exp(-age*.006)+.006*np.sin(age/8)
ratio=np.where(rent,ratio_rent,ratio_buy)
ratio=np.clip(ratio+rng.normal(0,np.where(rent,.009,.055),n),.012,.96)
prices=np.maximum(1,np.rint(original*ratio)).astype(int)
X=np.column_stack([np.eye(len(CATEGORIES))[cat],condition,rent,age,np.log1p(original)])
tr,tmp=train_test_split(np.arange(n),test_size=.30,random_state=SEED,stratify=rent)
cal,te=train_test_split(tmp,test_size=.50,random_state=SEED,stratify=rent[tmp])
model=GradientBoostingRegressor(n_estimators=110,max_depth=3,learning_rate=.065,loss='huber',random_state=SEED).fit(X[tr],prices[tr]/original[tr])
pred=lambda ix: np.clip(model.predict(X[ix]),.012,.96)*original[ix]
# Comparator uses only training-set category/mode median, with V2-like condition adjustment.
med={(c,r):float(np.median(prices[tr][(cat[tr]==c)&(rent[tr]==r)]/original[tr][(cat[tr]==c)&(rent[tr]==r)])) for c in range(len(CATEGORIES)) for r in [0,1]}
baseline=np.array([min(.96,max(.012,med[(cat[i],rent[i])]*[.75,1,1.15][condition[i]]))*original[i] for i in te])
# Mode-specific split conformal residual quantiles in ratio space; empirical test coverage reported.
q={}
for r in (0,1):
    idx=cal[rent[cal]==r];res=np.abs(prices[idx]-pred(idx))/original[idx]
    quant=min(1,math.ceil((len(res)+1)*.90)/len(res))
    q[str(r)]=float(np.quantile(res,quant,method='higher'))
test_pred=pred(te); q_test=np.array([q[str(r)] for r in rent[te]])*original[te]
coverage=np.mean((prices[te]>=np.maximum(1,test_pred-q_test))&(prices[te]<=np.minimum(original[te],test_pred+q_test)))
trees=[]
for estimator in model.estimators_[:,0]:
    t=estimator.tree_
    trees.append({"left":t.children_left.tolist(),"right":t.children_right.tolist(),"feature":t.feature.tolist(),"threshold":t.threshold.tolist(),"value":t.value[:,0,0].tolist()})
price_model={"features":[*CATEGORIES,"condition","rent","age_months","log_original"],"initial":float(model.init_.constant_[0,0]),"learning_rate":float(model.learning_rate),"trees":trees,"interval_ratio":q,"bounds":{"original":[100,30000],"age":[0,72]}}
price_metrics={"train":len(tr),"calibration":len(cal),"test":len(te),"baseline":reg_metrics(prices[te],baseline),"trained":reg_metrics(prices[te],test_pred),"interval_target":.90,"test_interval_coverage":clean(coverage),"buy":reg_metrics(prices[te][rent[te]==0],test_pred[rent[te]==0]),"rent":reg_metrics(prices[te][rent[te]==1],test_pred[rent[te]==1])}
set_tr=set(tr);set_cal=set(cal)
price_sha=save_csv('synthetic_price.csv',['row','category','condition','mode','age_months','original_inr','sample_price_inr','split'],((i,CATEGORIES[cat[i]],CONDITIONS[condition[i]],'Rent' if rent[i] else 'Buy',age[i],original[i],prices[i],'train' if i in set_tr else 'calibration' if i in set_cal else 'test') for i in range(n)))

# Group-disjoint ranking, features precede synthetic future click.
users=900; per=14
g=np.repeat(np.arange(users),per)
pref=rng.gamma(2,2,(users,7))
c=rng.integers(0,7,len(g))
interest=rng.poisson(pref[g,c]);saved=rng.binomial(1,np.clip(.04+.035*interest,0,.50))
discount=rng.uniform(0,.8,len(g));item_price=np.exp(rng.uniform(np.log(50),np.log(12000),len(g)))
rent2=rng.binomial(1,.28,len(g))
R=np.column_stack([np.log1p(interest),saved,discount,np.log1p(item_price),rent2])
click=rng.binomial(1,sig(-1.2+1.4*R[:,0]+1.1*saved+2.5*discount-.43*R[:,3]+.2*rent2))
rtr,rte=next(GroupShuffleSplit(n_splits=1,test_size=.25,random_state=SEED).split(R,click,groups=g))
rm,rs=train_lr(R[rtr],click[rtr]);rp=predict_lr(R[rte],rm,rs)
rb=2*R[rte,0]+.35*R[rte,1]+.4*R[rte,2]
def ranking_metrics(scores):
    nd=[];rr=[]
    for u in np.unique(g[rte]):
        take=g[rte]==u; labels=click[rte][take]; pp=scores[take]
        # Exclude no-positive groups from ranking metrics; record denominator.
        if not labels.any():continue
        nd.append(ndcg_score(labels[None,:],pp[None,:],k=5))
        rel=labels[np.argsort(-pp,kind='stable')]
        rr.append(1/(np.flatnonzero(rel)[0]+1))
    return {"roc_auc":clean(roc_auc_score(click[rte],scores)),"ndcg_at_5":clean(np.mean(nd)),"mrr":clean(np.mean(rr)),"positive_test_users":len(nd)}
ranking_metrics_out={"train_users":len(np.unique(g[rtr])),"test_users":len(np.unique(g[rte])),"train_rows":len(rtr),"test_rows":len(rte),"baseline":ranking_metrics(rb),"trained":ranking_metrics(rp)}
rset=set(rtr)
rank_sha=save_csv('synthetic_ranking.csv',['fictional_user','category','past_interest','historical_saved','discount','shown_price','rent','future_click','split'],((int(g[i]),CATEGORIES[c[i]],int(interest[i]),int(saved[i]),clean(discount[i]),clean(item_price[i]),int(rent2[i]),int(click[i]),'train' if i in rset else 'test') for i in range(len(g))))

# Synthetic listing anomaly triage, labels are injected unusual patterns, not fraud.
m=6000
z=rng.binomial(1,.16,m)
# Overlap intentional: many unusual examples have ordinary values; many normal examples are unusual.
deviation=np.clip(rng.normal(.18+.45*z,.20+.25*z,m),0,2.5)
short=np.clip(np.rint(rng.normal(115-53*z,53,m)),0,600)
fraction=np.clip(rng.normal(.50-.15*z,.23,m),.01,1)
A=np.column_stack([deviation,np.log1p(short),fraction])
atr,arem=train_test_split(np.arange(m),test_size=.30,random_state=SEED,stratify=z)
aval,ate=train_test_split(arem,test_size=.5,random_state=SEED,stratify=z[arem])
am,asc=train_lr(A[atr],z[atr])
vp=predict_lr(A[aval],am,asc)
# F1-selected threshold on validation only.
threshold=float(max(np.arange(.10,.91,.025),key=lambda t:f1_score(z[aval],vp>=t,zero_division=0)))
ap=predict_lr(A[ate],am,asc)
def clf(y,p,t):
    return {"average_precision":clean(average_precision_score(y,p)),"roc_auc":clean(roc_auc_score(y,p)),"precision":clean(precision_score(y,p>=t,zero_division=0)),"recall":clean(recall_score(y,p>=t,zero_division=0)),"f1":clean(f1_score(y,p>=t,zero_division=0)),"threshold":clean(t)}
anomaly_metrics={"train":len(atr),"validation":len(aval),"test":len(ate),"prevalence":clean(z[ate].mean()),"baseline":clf(z[ate],deviation[ate],.50),"trained":clf(z[ate],ap,threshold)}
aset=set(atr);vset=set(aval)
anomaly_sha=save_csv('synthetic_anomaly.csv',['row','relative_deviation','description_length','listed_fraction','injected_anomaly','split'],((i,clean(deviation[i]),int(short[i]),clean(fraction[i]),int(z[i]),'train' if i in aset else 'validation' if i in vset else 'test') for i in range(m)))

art={"version":"2.1.0-synthetic-benchmark","seed":SEED,"categories":CATEGORIES,"conditions":CONDITIONS,"price":price_model,"ranking":export_lr(rm,rs),"anomaly":{**export_lr(am,asc),"threshold":threshold}}
metrics={"version":art["version"],"data_kind":"synthetic only","seed":SEED,"libraries":{"python":platform.python_version(),"numpy":np.__version__,"scikit_learn":sklearn.__version__},"dataset_sha256":{"synthetic_price.csv":price_sha,"synthetic_ranking.csv":rank_sha,"synthetic_anomaly.csv":anomaly_sha},"price":price_metrics,"ranking":ranking_metrics_out,"anomaly":anomaly_metrics}
fixtures={
 "price":[{"category":CATEGORIES[cat[i]],"condition":CONDITIONS[condition[i]],"mode":"Rent" if rent[i] else "Buy","age":int(age[i]),"original":int(original[i]),"expected":float(pred(np.array([i]))[0])} for i in te[:15]],
 "ranking":[{"input":R[i].tolist(),"expected":float(predict_lr(R[i:i+1],rm,rs)[0])} for i in rte[:12]],
 "anomaly":[{"input":A[i].tolist(),"expected":float(predict_lr(A[i:i+1],am,asc)[0])} for i in ate[:12]]
}
for name,obj in [('models.json',art),('metrics.json',metrics),('parity-fixtures.json',fixtures)]:
    (ART/name).write_text(json.dumps(obj,indent=2,allow_nan=False)+'\n')
print(json.dumps(metrics,indent=2))
