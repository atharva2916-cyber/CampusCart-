"""Render the actual saved test metrics to the README benchmark image."""
import json
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
root=Path(__file__).resolve().parent
m=json.loads((root/'artifacts/metrics.json').read_text())
fig,axes=plt.subplots(1,3,figsize=(12.6,4.0),facecolor='#faf8f1')
spec=[('Price MAE (₹)\nLower is better',m['price']['baseline']['mae_inr'],m['price']['trained']['mae_inr'],None),('Ranking NDCG@5\nHigher is better',m['ranking']['baseline']['ndcg_at_5'],m['ranking']['trained']['ndcg_at_5'],1),('Anomaly average precision\nHigher is better',m['anomaly']['baseline']['average_precision'],m['anomaly']['trained']['average_precision'],1)]
for ax,(title,b,t,xmax) in zip(axes,spec):
    ax.set_facecolor('#faf8f1');bars=ax.barh(['Baseline','Trained'],[b,t],color=['#bbad8c','#254d38'],height=.48)
    ax.invert_yaxis();ax.set_title(title,loc='left',fontsize=12,fontweight='bold',color='#203b2c')
    ax.set_xlim(0,xmax or max(b,t)*1.22);ax.grid(axis='x',alpha=.16);ax.set_axisbelow(True)
    for sp in ax.spines.values():sp.set_visible(False)
    ax.tick_params(axis='both',length=0,labelsize=9,labelcolor='#42574a')
    for bar,v in zip(bars,[b,t]):
        label=f'{v:.0f}' if xmax is None else f'{v:.3f}'
        ax.text(v+(ax.get_xlim()[1]*.025),bar.get_y()+bar.get_height()/2,label,va='center',fontsize=10,color='#193e30')
fig.suptitle('CampusCart • measured holdout performance',x=.06,y=.97,ha='left',fontsize=17,fontweight='bold',color='#193e30')
fig.text(.06,.025,'Synthetic generated data only • different metrics and units; not real-world accuracy.',fontsize=10,color='#526557')
fig.tight_layout(rect=(.02,.08,1,.86));fig.savefig(root.parent/'docs/benchmark.png',dpi=160,bbox_inches='tight',facecolor=fig.get_facecolor());plt.close(fig)
