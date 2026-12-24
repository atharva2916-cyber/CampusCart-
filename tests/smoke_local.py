"""Local-only integration smoke check against a fresh, disposable demo DB.
Run with npm run dev on loopback port 5173; no actual records or money.
"""
import json, urllib.request, urllib.error, http.cookiejar
BASE="http://127.0.0.1:5173"
client=urllib.request.build_opener(urllib.request.ProxyHandler({}),urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
def call(path,payload=None,expected=200,raw=None):
    body=json.dumps(payload).encode() if payload is not None else raw
    req=urllib.request.Request(BASE+path,data=body,headers={"Content-Type":"application/json","Origin":BASE} if body is not None else {},method="POST" if body is not None else "GET")
    try:
        with client.open(req,timeout=30) as r: status=r.status;result=r.read()
    except urllib.error.HTTPError as e: status=e.code;result=e.read()
    assert status==expected,(path,status,expected,result[:300])
    return json.loads(result) if path.startswith('/api/') else result
def act(action,expected=200,**kwargs):return call("/api/workspace",{"action":action,**kwargs},expected)
call("/api/workspace",expected=401)
call("/signin-with-chatgpt?return_to=/")
state=call("/api/workspace")["state"]
assert len(state["institutions"])==0,"Use a fresh disposable local database for smoke test"
call("/api/workspace",expected=400,raw=b"{malformed")
call("/api/workspace",expected=413,raw=b" "*131073)
act("partner_create",expected=400,name="Invalid test",domain="college.ac.in")
st=act("partner_create",name="Fictional College",domain="fictional.test")["state"]
partner=st["institutions"][0]["id"]
st=act("roster_import",institutionId=partner,rows=[{"id":"DEMO-001","email":"student@fictional.test"}])["state"]
assert st["institutions"][0]["roster"]==[]
act("verify",expected=400,name="Fictional Student",campus="Fictional College",method="email",consent=True,institutionId=partner,demoId="DEMO-WRONG",demoEmail="student@fictional.test")
st=act("verify",name="Fictional Student",campus="Fictional College",method="email",consent=True,institutionId=partner,demoId="DEMO-001",demoEmail="student@fictional.test")["state"]
assert st["profile"]["rosterMatched"]
act("fee")
st=act("list",title="Sample notebook",category="Books & notes",condition="Good",price=100,original=250,age=10,description="Fictional notebook",mode="Buy")["state"]
assert st["listings"][0]["ageMonths"]==10
act("reserve",id="b1")
st=call("/api/workspace")["state"]; order=st["orders"][0]["id"]
act("release",expected=400,id=order)
act("received",id=order)
st=act("release",id=order)["state"]
assert st["orders"][0]["status"]=="released"
assert st["orders"][0]["commission"]==36
act("release",expected=400,id=order)
print("PASS: local auth, invalid JSON/oversize, synthetic institution and roster, verification, simulated fee, ML-age listing, receipt-first reservation/release, duplicate release rejected")
