"""Validate published synthetic data and split isolation against the manifest."""
import csv, hashlib, json
from pathlib import Path
from collections import Counter, defaultdict
base=Path(__file__).resolve().parent
metrics=json.loads((base/'artifacts/metrics.json').read_text())
assert metrics['data_kind']=='synthetic only'
for name,checksum in metrics['dataset_sha256'].items():
    path=base/'data'/name
    assert hashlib.sha256(path.read_bytes()).hexdigest()==checksum, f'{name}: checksum mismatch'
    rows=list(csv.DictReader(path.open(encoding='utf-8')))
    counts=Counter(r['split'] for r in rows)
    if 'fictional_user' in rows[0]:
        groups=defaultdict(set)
        for row in rows:groups[row['fictional_user']].add(row['split'])
        assert all(len(s)==1 for s in groups.values()), 'user split overlap'
        assert len(groups)==900 and len(rows)==12600
    elif name=='synthetic_price.csv':
        assert len(rows)==7200 and len({r['row'] for r in rows})==len(rows)
        assert counts=={'train':5040,'calibration':1080,'test':1080}
    else:
        assert len(rows)==6000 and len({r['row'] for r in rows})==len(rows)
        assert counts=={'train':4200,'validation':900,'test':900}
    print(name, len(rows), dict(counts), '✓ checksum/split verified')
