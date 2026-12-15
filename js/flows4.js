/* FDE Path Academy - business cases for every module (B13-B34), plus module + runnable Python logic for B1-B12.
   Step = [from, to, label, kind, payload, why]; kind "rule" = business rule check with payload.result true/false. */
(()=>{const F=window.FDE_FLOWS=window.FDE_FLOWS||[];
const EXTRA={
B1:{m:6,code:`open_ar = 410000
order_value = 520000
credit_limit = 1000000

if open_ar + order_value <= credit_limit:
    print("Release order for delivery")
else:
    over = open_ar + order_value - credit_limit
    print("Credit block - over limit by Rs", over)`},
B2:{m:6,code:`po_qty, grn_qty, inv_qty = 500, 480, 500
price = 500

if po_qty == grn_qty == inv_qty:
    print("Match - release payment")
else:
    short = inv_qty - grn_qty
    print("Block payment. Invoiced for", short, "units not received")
    print("Ask vendor for credit note: Rs", short * price)`},
B3:{m:4,code:`rates = {"A": (1950, 18), "B": (1840, 20), "C": (1790, 26)}  # price, transit days
max_days = 21

ok = {c: r for c, r in rates.items() if r[1] <= max_days}
carrier = min(ok, key=lambda c: ok[c][0])
buy = ok[carrier][0]
sell = round(buy / (1 - 0.12))      # keep a 12% margin
print("Carrier", carrier, "buy", buy, "sell", sell)`},
B4:{m:10,code:`delay_days = 3
tier = "gold"

if delay_days > 2 and tier in ("gold", "platinum"):
    print("Rebook next sailing and notify customer")
elif delay_days > 2:
    print("Notify customer")
else:
    print("Monitor only")`},
B5:{m:11,code:`jobs = [("JOB-501", "delivered", 0),
        ("JOB-77", "delivered", 1),
        ("JOB-90", "in transit", 0)]   # job, status, costs pending
done, exceptions = [], []
for job, status, costs_pending in jobs:
    if status == "delivered" and costs_pending == 0:
        done.append(job)
    else:
        exceptions.append(job)
print("Recognised:", done)
print("Exceptions:", exceptions)`},
B6:{m:8,code:`email = "Invoice INV-88 amount is wrong, please fix urgently"
text = email.lower()

if "invoice" in text or "amount" in text:
    category = "BILLING"
elif "delay" in text or "late" in text:
    category = "DELAY"
else:
    category = "OTHER"
priority = "P2" if "urgent" in text else "P3"
print(category, priority)`},
B7:{m:11,code:`posted = {("Blue Freight", "BF-9981")}
invoice = {"vendor": "Blue Freight", "no": "BF-9981",
           "lines": 100000, "tax": 18000, "total": 118000}

if invoice["lines"] + invoice["tax"] != invoice["total"]:
    print("Totals don't add up - reject")
elif (invoice["vendor"], invoice["no"]) in posted:
    print("Duplicate - send to AP clerk")
else:
    print("Post to SAP")`},
B8:{m:14,code:`def approver(amount):
    if amount <= 10000:
        return "auto-approve"
    elif amount <= 50000:
        return "finance manager"
    else:
        return "CFO"

for amt in [8000, 48000, 120000]:
    print(amt, "->", approver(amt))`},
B9:{m:2,code:`pallet_days, moves = 1240, 320
storage = pallet_days * 45
handling = moves * 120
total = storage + handling
minimum = 50000

bill = max(total, minimum)      # never below the contract minimum
print("Storage", storage, "+ handling", handling, "=", total)
print("Bill:", bill, "+ GST", round(bill * 0.18))`},
B10:{m:9,code:`answer = {"text": "Raise an amendment on the carrier portal",
          "sources": ["SOP 7.3"], "confidence": 0.86, "has_pii": False}

if answer["sources"] and not answer["has_pii"] and answer["confidence"] >= 0.7:
    print(answer["text"], "- source:", answer["sources"][0])
else:
    print("I'm not sure - please ask the documentation team")`},
B11:{m:7,code:`deliveries = {"A": [True] * 94 + [False] * 6,
              "B": [True] * 91 + [False] * 9,
              "C": [True] * 71 + [False] * 29}
TARGET = 0.90
for carrier, results in deliveries.items():
    rate = sum(results) / len(results)
    flag = "OK" if rate >= TARGET else "ALERT"
    print(carrier, round(rate * 100), "%", flag)`},
B12:{m:15,code:`target = 0.80
matched, total = 830, 1000
rate = matched / total

if rate >= target:
    print("PoC passed:", round(rate * 100), "% - plan production")
else:
    print("Below target - improve the matching rules first")`}};
F.forEach(f=>{if(EXTRA[f.id])Object.assign(f,EXTRA[f.id]);});
F.push(
{id:"B13",m:1,t:"Air freight charge: chargeable weight",c:"Pricing",rel:["1.1","1.3"],o:{before:"Quotes worked out by hand, frequent mistakes",after:"Same correct answer every time",kpi:"Billing disputes −60%"},
 a:"cs:user:Customer service|py:code:Python script|rs:doc:Rate slabs|out:screen:Quote",s:[
 ["cs","py","box 60 x 50 x 40 cm, 18 kg","data",{length_cm:60,width_cm:50,height_cm:40,actual_kg:18},""],
 ["py","py","volumetric = 60 x 50 x 40 / 6000 = 20 kg","self",{volumetric_kg:20},"Airlines charge for space as well as weight."],
 ["py","py","volumetric bigger than actual?","rule",{actual_kg:18,volumetric_kg:20,result:true},"Business rule: bill whichever is bigger - chargeable weight = 20 kg."],
 ["py","rs","rate for 20 kg","req",null,""],
 ["rs","py","₹95/kg (up to 45 kg slab)","res",{slab:"0-45 kg",rate:95},"if / elif / else picks the slab."],
 ["py","py","peak season fuel surcharge?","rule",{surcharge:"12%",result:true},""],
 ["py","out","₹2,128","res",{calc:"20 x 95 x 1.12"},""]],
 code:`def chargeable_weight(l, w, h, actual_kg):
    volumetric = l * w * h / 6000
    return max(actual_kg, volumetric)

def rate_per_kg(kg):
    if kg <= 45:
        return 95
    elif kg <= 100:
        return 82
    else:
        return 70

kg = chargeable_weight(60, 50, 40, 18)
charge = kg * rate_per_kg(kg) * 1.12   # 12% fuel surcharge
print("Chargeable kg:", kg)
print("Charge: Rs", round(charge))`},
{id:"B14",m:1,t:"Container detention charges",c:"Billing",rel:["1.1","1.2"],o:{before:"Charges missed - money left on the table",after:"Every late container billed correctly",kpi:"+₹4 L recovered a month"},
 a:"ev:tms:Container events|py:code:Detention calculator|ct:doc:Contract|sap:erp:SAP billing",s:[
 ["ev","py","returned after 11 days","data",{gate_out:"2026-12-01",returned:"2026-12-12",days_used:11},""],
 ["py","ct","free days for Acme?","req",null,""],
 ["ct","py","5 free days","res",{free_days:5},""],
 ["py","py","days used > free days?","rule",{days_used:11,free_days:5,result:true},"Business rule: only days after the free period are charged."],
 ["py","py","loop: 3 x ₹1,500 then 3 x ₹3,000","self",{chargeable_days:6,total:"₹13,500"},"A for loop applies a different rate after day 3."],
 ["py","sap","bill ₹13,500","data",null,""]],
 code:`def detention(days_used, free_days=5):
    chargeable = max(0, days_used - free_days)
    total = 0
    for day in range(1, chargeable + 1):
        if day <= 3:
            total += 1500      # first 3 extra days
        else:
            total += 3000      # after that, double rate
    return chargeable, total

days, amount = detention(11)
print(days, "chargeable days -> Rs", amount)`},
{id:"B15",m:2,t:"Receivables aging report",c:"Finance",rel:["2.2","2.3"],o:{before:"Aging rebuilt in Excel every Monday",after:"Live report with automatic escalations",kpi:"Bad debt −25%"},
 a:"fin:user:Finance team|q:code:Query|db:db:Invoices table|rep:chart:Aging report",s:[
 ["fin","q","who owes us, and how late?","req",null,""],
 ["q","db","GROUP BY customer, bucket","req","SELECT customer, CASE WHEN days_overdue <= 30 THEN '0-30' ... END AS bucket, SUM(amount) FROM invoices GROUP BY customer, bucket",""],
 ["db","db","75 days late → which bucket?","rule",{days_overdue:75,bucket:"61-90",result:true},"CASE WHEN is SQL's if / elif."],
 ["db","rep","totals per bucket","res",{Acme:{"61-90":"₹1,20,000","90+":"₹5,00,000"}},""],
 ["rep","rep","90+ bucket over ₹5 L?","rule",{customer:"Acme","90+":"₹5,00,000",result:true},"Business rule: big, very late balances go to collections."],
 ["rep","fin","escalate Acme","evt",null,""]],
 code:`invoices = [("Acme", 120000, 75), ("Acme", 500000, 95),
            ("Zenith", 80000, 20), ("Zenith", 45000, 40)]

def bucket(days):
    if days <= 30:
        return "0-30"
    elif days <= 60:
        return "31-60"
    elif days <= 90:
        return "61-90"
    return "90+"

aging = {}
for customer, amount, days in invoices:
    key = (customer, bucket(days))
    aging[key] = aging.get(key, 0) + amount
for (customer, b), amount in sorted(aging.items()):
    print(customer, b, amount)`},
{id:"B16",m:3,t:"Nightly backup & disk clean-up job",c:"IT operations",rel:["3.1","3.5"],o:{before:"Server crashed when the disk filled up",after:"Cleans and backs itself up every night",kpi:"Zero disk-full outages"},
 a:"cron:clock:Scheduler (cron)|sh:code:backup.sh|fs:file:Server disk|st:cloud:Backup storage|al:mail:Alert",s:[
 ["cron","sh","02:00 run backup.sh","evt",null,""],
 ["sh","fs","how full is the disk?","req",{command:"df -h /"},""],
 ["fs","sh","87% used","res",null,""],
 ["sh","sh","disk over 85%?","rule",{used:"87%",limit:"85%",result:true},"Business rule: clean up before it becomes an outage."],
 ["sh","fs","delete logs older than 14 days","req",{command:"find /var/log/app -mtime +14 -delete"},""],
 ["sh","st","upload db backup","data",{file:"db_2026-12-15.gz",size:"1.2 GB"},""],
 ["sh","al","done - disk now 61%","res",null,""]],
 code:`disk_used = 87                    # percent
log_ages = [3, 9, 15, 21, 30]     # days old

if disk_used > 85:
    keep = [age for age in log_ages if age <= 14]
    removed = len(log_ages) - len(keep)
    print("Disk high - removed", removed, "old log files")
else:
    keep = log_ages
    print("Disk OK")
print("Logs kept:", keep)`},
{id:"B17",m:3,t:"Safe releases: branches & environment config",c:"IT operations",rel:["3.2","3.4"],o:{before:"Test data once posted into live SAP",after:"Impossible by design",kpi:"0 production accidents"},
 a:"dev:user:Developer|gh:git:GitHub|app:server:App|cfg:key:Environment config|ops:team:Release owner",s:[
 ["dev","gh","PR: change invoice cut-off","req",null,""],
 ["gh","gh","tests pass AND 1 approval?","rule",{tests:"passed",approvals:1,result:true},"Business rule: nothing merges without tests and a reviewer."],
 ["gh","app","deploy to staging","evt",null,""],
 ["app","cfg","read APP_ENV","req",null,""],
 ["cfg","app","staging + DRY_RUN on","res",{APP_ENV:"staging",DRY_RUN:"true"},""],
 ["app","app","prod AND dry-run off?","rule",{env:"staging",result:false},"Business rule: only production with dry-run off may post to real SAP."],
 ["ops","gh","approve production release","res",null,""]],
 code:`import os
env = os.getenv("APP_ENV", "staging")
dry_run = os.getenv("DRY_RUN", "true") == "true"

def post_to_sap(invoice):
    if env == "prod" and not dry_run:
        return "POSTED " + invoice
    return "DRY RUN (would post " + invoice + ")"

print("Environment:", env)
print(post_to_sap("INV-88"))`},
{id:"B18",m:4,t:"Carrier tracking API with retries & cache",c:"Integration",rel:["4.2","4.1"],o:{before:"Portal showed errors whenever the carrier was slow",after:"Retries and cache hide carrier hiccups",kpi:"Tracking errors −90%"},
 a:"cus:browser:Customer portal|app:code:Tracking service|cache:cache:Cache|api:server:Carrier API",s:[
 ["cus","app","where is AWB 176-123?","req",null,""],
 ["app","cache","seen in last 10 minutes?","req",null,""],
 ["cache","app","no","res",null,""],
 ["app","api","GET /track/176-123","req",null,""],
 ["api","app","503 busy","err",{status:503},""],
 ["app","app","temporary error AND retries left?","rule",{status:503,attempt:1,max:3,result:true},"Business rule: retry 5xx and 429; never retry 4xx mistakes."],
 ["app","api","retry after 2 s","req",null,""],
 ["api","app","200: arrived at Delhi hub","res",null,""],
 ["app","cache","keep 10 minutes","data",null,""],
 ["app","cus","Arrived at Delhi hub","res",null,""]],
 code:`responses = [503, 503, 200]     # what the carrier returns each try

for attempt in range(3):
    status = responses[attempt]
    if status == 200:
        print("Attempt", attempt + 1, "-> success")
        break
    elif status in (429, 500, 502, 503):
        print("Attempt", attempt + 1, "-> temporary error", status, "- retry")
    else:
        print("Permanent error", status, "- stop")
        break`},
{id:"B19",m:5,t:"Testing GST logic before go-live",c:"Finance",rel:["5.2","5.1"],o:{before:"Tax bugs found by auditors",after:"Found by tests in seconds",kpi:"Tax corrections −95%"},
 a:"fin:team:Finance|dev:user:Developer|code:code:gst.py|t:test:Tests|ci:ci:CI",s:[
 ["fin","dev","same state: CGST + SGST; else IGST","req",null,"The business rule comes from finance, in plain words."],
 ["dev","code","gst(amount, from, to)","data",null,""],
 ["t","code","₹1,000, Tamil Nadu → Tamil Nadu","req",null,""],
 ["code","code","same state?","rule",{from:"TN",to:"TN",result:true},""],
 ["code","t","CGST 90 + SGST 90","res",null,""],
 ["t","code","₹1,000, Tamil Nadu → Karnataka","req",null,""],
 ["code","code","same state?","rule",{from:"TN",to:"KA",result:false},""],
 ["code","t","IGST 180","res",null,""],
 ["ci","fin","all tests green","res",null,""]],
 code:`def gst(amount, from_state, to_state, rate=0.18):
    tax = amount * rate
    if from_state == to_state:
        return {"CGST": tax / 2, "SGST": tax / 2}
    else:
        return {"IGST": tax}

assert gst(1000, "TN", "TN") == {"CGST": 90.0, "SGST": 90.0}
assert gst(1000, "TN", "KA") == {"IGST": 180.0}
print("All GST tests passed")
print(gst(1000, "TN", "KA"))`},
{id:"B20",m:5,t:"Debugging a wrong invoice total from logs",c:"Support",rel:["5.3","12.5"],o:{before:"Days to find billing bugs",after:"Found in minutes from the logs",kpi:"Time to fix: 3 days → 2 hours"},
 a:"cus:team:Customer|sup:user:Support|log:log:App logs|dev:user:Developer|code:code:Billing code",s:[
 ["cus","sup","INV-501 is ₹1,180 too high","req",null,""],
 ["sup","log","search INV-501","req",null,""],
 ["log","sup","line L-2 added twice after a timeout","res",{line:"L-2",added:2},""],
 ["sup","dev","bug: duplicate line on retry","evt",null,""],
 ["dev","code","line already on the invoice?","rule",{line:"L-2",exists:true,result:true},"Fix: skip a line that's already there."],
 ["dev","code","add a test + fix","data",null,""],
 ["code","cus","corrected invoice","res",null,""]],
 code:`invoice_lines = []

def add_line(line_id, amount):
    if any(l[0] == line_id for l in invoice_lines):
        print("Skipped duplicate", line_id)
        return
    invoice_lines.append((line_id, amount))

add_line("L-1", 1000)
add_line("L-2", 1180)
add_line("L-2", 1180)    # retry after a timeout
print("Total:", sum(a for _, a in invoice_lines))`},
{id:"B21",m:7,t:"Predicting late deliveries",c:"Operations",rel:["7.1","7.3"],o:{before:"Reacted after delays happened",after:"Act 2 days before",kpi:"On-time deliveries +9%"},
 a:"dw:db:Delivery history|ml:chart:Risk model|ops:user:Ops planner|tms:tms:TMS",s:[
 ["dw","ml","distance, carrier record, weekday","data",null,""],
 ["ml","ops","S7 late risk 0.85","res",{shipment:"S7",risk:0.85},""],
 ["ops","ops","risk ≥ 0.7?","rule",{risk:0.85,threshold:0.7,result:true},"Business rule: act only when risk is high, so the team isn't flooded."],
 ["ops","tms","switch S7 to express","req",null,""],
 ["ml","ops","S9 late risk 0.20","res",{shipment:"S9",risk:0.2},""],
 ["ops","ops","risk ≥ 0.7?","rule",{risk:0.2,threshold:0.7,result:false},"No action needed."]],
 code:`def late_risk(distance_km, carrier_on_time, is_monday):
    risk = 0.2
    if distance_km > 1000:
        risk += 0.3
    if carrier_on_time < 0.85:
        risk += 0.25
    if is_monday:
        risk += 0.1
    return round(min(risk, 1.0), 2)

for sid, d, c, mon in [("S7", 1400, 0.80, True), ("S9", 300, 0.95, False)]:
    r = late_risk(d, c, mon)
    action = "switch to express" if r >= 0.7 else "no action"
    print(sid, "risk", r, "->", action)`},
{id:"B22",m:8,t:"Contract rates extracted to JSON",c:"Pricing",rel:["8.4","8.5"],o:{before:"Pricing team retyped contracts for days",after:"Extracted and checked in minutes",kpi:"Contract setup: 3 days → 2 hours"},
 a:"doc:doc:Rate contract|llm:llm:LLM|val:shield:Checks|db:db:Rate table|pt:user:Pricing team",s:[
 ["doc","llm","40-page contract","data",null,""],
 ["llm","val","{lane, rate, valid_to}","data",{lane:"MAA-BLR",rate:42.5,valid_to:null},""],
 ["val","val","all fields present?","rule",{missing:["valid_to"],result:false},"Business rule: incomplete data never reaches the rate table."],
 ["val","llm","retry: valid_to is missing","req",null,""],
 ["llm","val","valid_to 2027-03-31","data",null,""],
 ["val","val","rate within ±20% of market?","rule",{rate:42.5,market:40,result:true},"Catch typos like 425 instead of 42.5."],
 ["val","db","save 18 lanes","data",null,""],
 ["db","pt","review 2 flagged lanes","evt",null,""]],
 code:`extracted = {"lane": "MAA-BLR", "rate": 42.5, "valid_to": None}
required = ["lane", "rate", "valid_to"]
market_rate = 40

missing = [f for f in required if not extracted.get(f)]
if missing:
    print("Ask the model again - missing:", missing)
else:
    gap = abs(extracted["rate"] - market_rate) / market_rate
    print("Rate check:", "OK" if gap <= 0.20 else "flag for review")`},
{id:"B23",m:9,t:"Customer-safe answers with permission filters",c:"Account management",rel:["9.2","9.3"],o:{before:"Risk of showing one customer's terms to another",after:"Filters decide who sees what",kpi:"0 data leaks"},
 a:"u:user:Account manager|app:code:RAG app|vdb:vec:Vector DB|llm:llm:LLM",s:[
 ["u","app","Acme's free-days terms?","req",null,""],
 ["app","app","may this user see Acme documents?","rule",{user_accounts:["Acme"],result:true},"Business rule: check permission before searching."],
 ["app","vdb","search, filter customer = Acme","req",null,""],
 ["vdb","app","Acme contract chunks","res",{best_score:0.88},"A Zenith chunk scored higher but was filtered out."],
 ["app","app","best score ≥ 0.75?","rule",{best:0.88,result:true},""],
 ["app","llm","answer only from these","req",null,""],
 ["llm","u","5 free days [Acme contract §4]","res",null,""]],
 code:`chunks = [
    {"customer": "Acme",   "text": "Acme: 5 free days",   "score": 0.88},
    {"customer": "Zenith", "text": "Zenith: 7 free days", "score": 0.91},
]
allowed = {"Acme"}

visible = [c for c in chunks if c["customer"] in allowed]
best = max(visible, key=lambda c: c["score"])
if best["score"] >= 0.75:
    print("Answer from:", best["text"])
else:
    print("Not sure - ask a colleague")`},
{id:"B24",m:10,t:"Booking agent with spending limits",c:"Operations",rel:["10.1","10.2"],o:{before:"An agent could spend without limits",after:"Hard limits plus human approval",kpi:"0 surprise bills"},
 a:"u:user:Ops user|ag:agent:Booking agent|t:tool:Courier tool|lim:shield:Spend limits|mgr:user:Manager",s:[
 ["u","ag","3 urgent samples to Pune","req",null,""],
 ["ag","t","get quote","req",null,""],
 ["t","ag","₹4,800 express","res",null,""],
 ["ag","lim","book ₹4,800?","req",null,""],
 ["lim","lim","≤ ₹5,000 each AND ≤ ₹20,000 a day?","rule",{amount:4800,spent_today:17000,result:false},"Business rule: this booking would break the daily limit."],
 ["lim","mgr","approval needed","req",null,""],
 ["mgr","lim","approved","res",null,""],
 ["ag","t","book","req",null,""],
 ["t","u","booked, AWB 9921","res",null,""]],
 code:`PER_BOOKING = 5000
PER_DAY = 20000
spent_today = 17000

def can_book(amount):
    if amount > PER_BOOKING:
        return "needs approval (too big)"
    if spent_today + amount > PER_DAY:
        return "needs approval (daily limit)"
    return "auto-approved"

print(can_book(4800))
print(can_book(2500))`},
{id:"B25",m:12,t:"Release gate: evaluate a chatbot",c:"Quality",rel:["12.1","12.2"],o:{before:"Shipped and hoped",after:"Ship only when the score passes",kpi:"Wrong answers in production −70%"},
 a:"qs:sheet:50 real questions|bot:agent:Chatbot|g:test:Grader|ro:user:Release owner",s:[
 ["qs","bot","run 50 questions","req",null,""],
 ["bot","g","50 answers","data",null,""],
 ["g","g","correct? grounded? safe?","self",null,""],
 ["g","g","accuracy ≥ 90% AND 0 unsafe?","rule",{accuracy:"86%",unsafe:1,result:false},"Business rule: the release gate."],
 ["g","ro","blocked: 7 wrong, 1 unsafe","err",null,""],
 ["bot","g","v2 after fixes","data",null,""],
 ["g","g","accuracy ≥ 90% AND 0 unsafe?","rule",{accuracy:"94%",unsafe:0,result:true},""],
 ["g","ro","ship v2","res",null,""]],
 code:`results = [True] * 43 + [False] * 7     # 50 graded answers
unsafe = 1

accuracy = sum(results) / len(results)
print("Accuracy:", round(accuracy * 100), "%")
if accuracy >= 0.90 and unsafe == 0:
    print("Release approved")
else:
    print("Blocked - fix and re-test")`},
{id:"B26",m:12,t:"Never bill twice: idempotent invoices",c:"Finance",rel:["12.5","12.3"],o:{before:"Customers occasionally double-billed",after:"Retries are always safe",kpi:"Duplicate invoices: 0"},
 a:"ag:agent:Billing agent|api:server:Invoice API|db:db:Invoices|cus:team:Customer",s:[
 ["ag","api","create invoice, key JOB-501","req",{"Idempotency-Key":"JOB-501"},""],
 ["api","db","insert INV-9001","data",null,""],
 ["api","ag","timeout","err",null,"The invoice was saved, but the reply got lost."],
 ["ag","api","retry, same key","req",null,""],
 ["api","api","key JOB-501 seen before?","rule",{key:"JOB-501",result:true},"Business rule: same key = same invoice."],
 ["api","ag","existing INV-9001","res",null,""],
 ["api","cus","one invoice only","res",null,""]],
 code:`processed = {}

def create_invoice(key, amount):
    if key in processed:
        return processed[key], "already done"
    invoice_no = "INV-" + str(9000 + len(processed) + 1)
    processed[key] = invoice_no
    return invoice_no, "created"

print(create_invoice("JOB-501", 52000))
print(create_invoice("JOB-501", 52000))   # retry after a timeout`},
{id:"B27",m:13,t:"Auto-scaling for month-end load",c:"Infrastructure",rel:["13.11","13.10"],o:{before:"Slow system every month-end",after:"Grows and shrinks by itself",kpi:"Month-end p95: 6 s → 1.2 s"},
 a:"us:team:Users|lb:proxy:Load balancer|app:server:App instances|mon:chart:Metrics|cl:cloud:Cloud",s:[
 ["us","lb","month-end: 5x traffic","req",null,""],
 ["mon","mon","CPU over 70% for 5 min?","rule",{cpu:"84%",result:true},"Business rule: scale out before users feel it."],
 ["mon","cl","add 2 instances","req",null,""],
 ["cl","app","start 2 more","evt",null,""],
 ["lb","app","spread traffic over 4","req",null,""],
 ["mon","mon","CPU under 30% for 30 min?","rule",{cpu:"22%",result:true},"Scale back in to save money."],
 ["cl","app","back to 2","evt",null,""]],
 code:`def desired_instances(cpu_percent, current):
    if cpu_percent > 70:
        return min(current + 2, 8)     # scale out, max 8
    elif cpu_percent < 30:
        return max(current - 1, 2)     # scale in, keep 2
    return current

current = 2
for cpu in [45, 84, 78, 22, 18]:
    current = desired_instances(cpu, current)
    print("CPU", cpu, "% ->", current, "instances")`},
{id:"B28",m:13,t:"Blue-green release with automatic rollback",c:"Infrastructure",rel:["13.3","13.4"],o:{before:"Bad releases hit every user",after:"Only 10% see it, for minutes",kpi:"Release incidents −80%"},
 a:"ci:ci:CI/CD|blue:server:Blue (live v1)|green:server:Green (new v2)|lb:proxy:Load balancer|mon:chart:Health checks",s:[
 ["ci","green","deploy v2","evt",null,""],
 ["mon","green","health check","req",null,""],
 ["green","mon","200 OK","res",null,""],
 ["lb","green","send 10% of traffic","req",null,""],
 ["mon","mon","error rate below 1%?","rule",{errors:"3.4%",result:false},"Business rule: promote only if the new version is healthy under real traffic."],
 ["lb","blue","all traffic back to v1","evt",null,""],
 ["mon","ci","v2 rolled back, team alerted","err",null,""]],
 code:`error_rate = 0.034     # 3.4% on the new version
LIMIT = 0.01

if error_rate < LIMIT:
    print("Promote v2 to 100% of traffic")
else:
    print("Roll back to v1 - error rate", round(error_rate * 100, 1), "%")`},
{id:"B29",m:14,t:"Mask personal data before the LLM",c:"Compliance",rel:["14.3","14.5"],o:{before:"Personal data sent to an outside AI",after:"Masked before it leaves",kpi:"DPDP-ready"},
 a:"tk:mail:Support ticket|red:shield:Redactor|llm:llm:Cloud LLM|log:log:Audit log",s:[
 ["tk","red","'Call Ravi on 98400 12345, PAN ABCDE1234F'","data",null,""],
 ["red","red","contains phone or PAN?","rule",{phone:true,pan:true,result:true},"Business rule: personal data never leaves unmasked."],
 ["red","llm","'Call Ravi on [PHONE], PAN [PAN]'","data",null,""],
 ["llm","red","summary","res",null,""],
 ["red","log","masked 2 items","data",null,""]],
 code:`import re
text = "Call Ravi on 98400 12345, PAN ABCDE1234F"
rules = {
    "[PHONE]": r"\\b\\d{5}\\s?\\d{5}\\b",
    "[PAN]":   r"\\b[A-Z]{5}\\d{4}[A-Z]\\b",
}
for tag, pattern in rules.items():
    text = re.sub(pattern, tag, text)
print(text)`},
{id:"B30",m:15,t:"Choosing which process to automate first",c:"FDE delivery",rel:["15.1","15.2"],o:{before:"Started with the loudest request",after:"Started with the best value",kpi:"First win in 3 weeks"},
 a:"ops:team:Ops teams|fde:user:FDE|sc:sheet:Scoring sheet|sp:team:Sponsor",s:[
 ["ops","fde","5 painful processes","data",null,""],
 ["fde","sc","score = hours x people","req",null,""],
 ["sc","sc","data ready AND ≤ 4 weeks?","rule",{process:"invoice matching",result:true},"Business rule: a first PoC must be quick and have real data."],
 ["sc","sc","customs docs: data ready?","rule",{process:"customs docs",result:false},"Parked for later."],
 ["fde","sp","PoC: invoice matching","req",null,""],
 ["sp","fde","go","res",null,""]],
 code:`processes = [
    # name, hours per week, people, data ready, weeks to build
    ("Invoice matching", 10, 6, True, 3),
    ("Rate updates",      6, 2, True, 2),
    ("Customs docs",     12, 4, False, 6),
]

def score(p):
    name, hours, people, ready, weeks = p
    if not ready or weeks > 4:
        return 0                 # not a good first PoC
    return hours * people

for p in sorted(processes, key=score, reverse=True):
    print(p[0], "score", score(p))`},
{id:"B31",m:16,t:"Daily AI cost guardrail",c:"Operations",rel:["16.2","16.1"],o:{before:"Surprise AI bills",after:"Spend stays under budget",kpi:"AI cost −45%"},
 a:"app:code:AI app|meter:chart:Cost meter|sm:cpu:Small model|big:llm:Big model|al:mail:Alert",s:[
 ["app","meter","today's spend?","req",null,""],
 ["meter","app","$46 of $50","res",null,""],
 ["app","app","spend over 90% of budget?","rule",{spend:46,budget:50,result:true},"Business rule: protect the budget, keep quality for hard tasks."],
 ["app","sm","easy requests → small model","req",null,""],
 ["app","big","hard requests only","req",null,""],
 ["meter","al","92% of budget used","evt",null,""]],
 code:`budget = 50.0
spent = 46.0

def pick_model(difficulty):
    if spent > 0.9 * budget and difficulty == "easy":
        return "small model"
    return "big model"

for task, level in [("classify email", "easy"), ("explain contract", "hard")]:
    print(task, "->", pick_model(level))`},
{id:"B32",m:16,t:"On-call: SAP posting failures",c:"Operations",rel:["16.3","16.1"],o:{before:"Failures found the next morning",after:"Paged in 10 minutes, nothing lost",kpi:"Lost postings: 0"},
 a:"mon:chart:Monitoring|oc:user:On-call|rb:doc:Runbook|q:queue:Retry queue|sap:erp:SAP",s:[
 ["mon","mon","failures over 5% in 10 min?","rule",{rate:"18%",result:true},"Business rule: page a person only for real problems."],
 ["mon","oc","page: SAP postings failing","err",null,""],
 ["oc","rb","open the SAP posting runbook","req",null,""],
 ["rb","oc","check SAP status, pause queue","res",null,""],
 ["oc","q","pause","req",null,""],
 ["sap","oc","SAP back after patch","res",null,""],
 ["oc","q","resume + replay 212","req",null,""],
 ["q","sap","212 posted","data",null,""]],
 code:`attempts = 240
failures = 43
rate = failures / attempts

if rate > 0.05:
    print("ALERT: failure rate", round(rate * 100), "% - page on-call")
    print("Runbook step 1: check SAP status")
else:
    print("All good")`},
{id:"B33",m:17,t:"Capstone: invoice dispute assistant",c:"Capstone",rel:["17.1","10.2","11.3"],o:{before:"Disputes took 2 weeks",after:"Resolved in 1 day",kpi:"Dispute cycle −85%"},
 a:"cus:mail:Customer email|ag:agent:Dispute agent|sap:erp:SAP|cw:tms:CargoWise|fin:user:Finance",s:[
 ["cus","ag","rate on INV-88 is wrong","req",null,""],
 ["ag","sap","invoice lines","req",null,""],
 ["ag","cw","contract rate for the job","req",null,""],
 ["cw","ag","contract ₹42.5/kg, billed ₹45/kg","res",{weight_kg:2500},""],
 ["ag","ag","billed rate above contract?","rule",{billed:45,contract:42.5,result:true},""],
 ["ag","ag","difference ≤ ₹10,000?","rule",{difference:"₹6,250",result:true},"Business rule: small differences get a credit note draft; big ones go to a manager."],
 ["ag","fin","credit note drafted for approval","req",null,""],
 ["fin","cus","credit note + apology","res",null,""]],
 code:`billed_rate, contract_rate, weight = 45.0, 42.5, 2500
difference = (billed_rate - contract_rate) * weight

if billed_rate > contract_rate:
    if difference <= 10000:
        print("Draft credit note Rs", difference, "- send for approval")
    else:
        print("Escalate to finance manager: Rs", difference)
else:
    print("Invoice is correct - explain to the customer")`},
{id:"B34",m:17,t:"Interview case: ETA alert system design",c:"Interview",rel:["17.3","4.5"],o:{before:"Vague system design answers",after:"Clear rules, trade-offs and failure plans",kpi:"Interview-ready"},
 a:"iv:user:Interviewer|you:user:You|wb:doc:Design",s:[
 ["iv","you","ETA alerts for 10k shipments a day","req",null,""],
 ["you","iv","who gets alerts? how fast?","req",null,"Clarify before designing."],
 ["you","wb","events → rules → notify","data",null,""],
 ["wb","wb","alert only if ETA moves over 6 h?","rule",{old_eta_h:48,new_eta_h:60,result:true},"Business rule: avoid alert spam."],
 ["you","wb","queue + workers + de-duplicate","data",null,""],
 ["iv","you","what if the carrier API is down?","req",null,""],
 ["you","iv","retry, keep last ETA, mark it stale","res",null,""]],
 code:`def should_alert(old_eta_h, new_eta_h, already_alerted):
    if already_alerted:
        return False                    # no spam
    return new_eta_h - old_eta_h > 6    # only big changes

print(should_alert(48, 50, False))   # small change
print(should_alert(48, 60, False))   # 12 hours later -> alert
print(should_alert(48, 60, True))    # already told them`}
);})();
