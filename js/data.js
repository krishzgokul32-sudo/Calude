/* FDE Path - course data */
window.FDE_DATA=(()=>{const R=String.raw;

const COURSE = [
 {t:"Python Foundations", l:["Python Fundamentals: variables, types, operators & control flow","Data Structures: lists, tuples, dictionaries & sets","Functions, Scope & Modules","Files, CSV/JSON & Error Handling","Object-Oriented Python","Virtual Environments, pip & Project Structure"]},
 {t:"Data Handling with SQL & Pandas", l:["SQL Basics: SELECT, WHERE, ORDER BY","Joins, GROUP BY & Aggregations","Pandas DataFrames","Cleaning Messy Business Data","Excel Automation with Pandas & openpyxl"]},
 {t:"Developer Tooling: Linux, Git & CLI", l:["Terminal & Linux Essentials","Git & GitHub Workflow","Building CLI Tools with argparse","Environment Variables & Configuration","Linux Internals: shell, kernel & user space","Everything Is a File: processes, syscalls & permissions"]},
 {t:"APIs & Web Services", l:["HTTP & REST Fundamentals","Calling APIs with requests","Authentication: API Keys, OAuth2 & JWT","Building APIs with FastAPI","Webhooks & Async Basics","Testing APIs from the Terminal with curl"]},
 {t:"Software Engineering Practices", l:["Clean Code & Type Hints","Testing with pytest","Logging & Debugging Production Code","Code Review & Documentation","High-Level vs Low-Level Design: abstraction, coupling & contracts","Owning AI-Written Code: reviewing diffs from coding agents"]},
 {t:"Data Integration & ETL", l:["ETL Pipeline Design","Integrating Enterprise Systems (ERP, CRM, TMS)","Scheduling & Orchestration","Data Validation & Reconciliation"]},
 {t:"Machine Learning Foundations", l:["ML Concepts & Workflow","Regression & Classification with scikit-learn","Model Evaluation Metrics","Feature Engineering","Deep Learning & NLP Essentials"]},
 {t:"LLM Fundamentals & Prompt Engineering", l:["How LLMs Work: tokens, context & temperature","Calling LLM APIs","Prompt Engineering Patterns","Structured Outputs & JSON","Context Engineering","Fine-Tuning: when it beats prompting","Reading Model Cards & Choosing a Model"]},
 {t:"Embeddings, Vector Databases & RAG", l:["Embeddings & Similarity Search","Vector Databases","Building a RAG Pipeline","Chunking, Retrieval Quality & Reranking"]},
 {t:"AI Agents & Tool Use", l:["What Is an Agent? Loop, tools & memory","Function Calling & Tool Use","MCP: Model Context Protocol","Multi-step Agents & Planning","Multi-Agent Systems","AI-Assisted Coding for FDEs","Building Your First AI Agent End to End","Voice Agents: speech in, speech out","Connecting Agents to Databases: MongoDB through MCP","Browser Agents: Playwright & Chrome DevTools MCP","Fixing the Chatbot Context Problem: memory & summaries"]},
 {t:"Agent Frameworks & Workflow Automation", l:["LangChain & LangGraph Basics","n8n & Power Automate with AI","Human-in-the-loop Workflows","Document AI: OCR & Data Extraction","No-code Agent Builders: OpenAI Agent Builder & similar tools","Harness Engineering: the code around the model","Case Study: Subtitling 1,000+ Hours of Video with AI in One Night"]},
 {t:"Evaluation, Guardrails & Reliability", l:["Evaluating LLM Applications","Guardrails & Safety","Handling Failures: retries, fallbacks & timeouts","Controlling Hallucinations","Idempotency: one precise instruction beats a long prompt"]},
 {t:"Cloud, Docker & Deployment", l:["Docker Fundamentals","Cloud Basics: AWS, Azure & GCP","CI/CD Pipelines","Deploying an AI Service","Small Models & Local AI","Containers vs VMs: namespaces, cgroups & the shared kernel","Docker Images in Depth: layers, caching & Dockerfile order","Docker Compose: running multi-container apps","Reverse Proxy & HTTPS with Traefik","Kubernetes Basics: when Compose is not enough","Capacity Planning: CPU, memory & scaling limits"]},
 {t:"Security & Enterprise Integration", l:["Secrets Management","SSO, RBAC & Access Control","PII, Data Privacy & Compliance","On-prem & Network Constraints","AI Security: prompt injection & data leakage","Security Fundamentals for the AI Era: attack surface & threat models","AI-Assisted Vulnerability Discovery and Its Limits","AI-Augmented Pentesting & Capture The Flag","Security Career Paths for Developers: Red Team, Blue Team & AppSec"]},
 {t:"Customer Discovery & Solution Design", l:["The FDE Role & Customer Discovery","Scoping a Proof of Concept","Writing Solution Architecture Docs","Stakeholder Communication & Demos"]},
 {t:"Production Ops: Observability & Cost", l:["Monitoring & Tracing LLM Apps","Cost & Latency Optimisation","Incident Response & Runbooks","Handover to Customer Teams"]},
 {t:"Capstone & FDE Interview Prep", l:["Capstone Design: AI Logistics Assistant","Capstone Build & Deploy","FDE Interview: Coding & System Design","FDE Interview: Customer Case & Behavioural"]}
];
const TRACKS = {0:"Engineering Foundations",5:"Data & ML Foundations",7:"LLM Mastery",9:"Agents & Systems",12:"Ship & Secure",14:"Customer Delivery & Production",16:"Career Launch"};
const ATLAS = "https://kshirol-dev.github.io/learnAI/";
const ATL = {
 0:[["AI Fundamentals","AIFundamentals"]],
 4:[["AI-Assisted Coding","AIAssistedCoding"]],
 6:[["Classic Machine Learning","ClassicML"],["Deep Learning Fundamentals","DeepLearning"],["Natural Language Processing","NLP"],["Math for AI","MathForAI"]],
 7:[["How LLMs Work","HowLLMsWork"],["Prompt Engineering","PromptEngineering"],["Context Engineering","ContextEngineering"],["Fine-Tuning","FineTuning"],["Reading Model Cards","ReadingModelCards"],["Reasoning & Chain-of-Thought Models","ReasoningAI"]],
 8:[["RAG (Retrieval-Augmented Generation)","RAG"]],
 9:[["Agentic AI","AgenticAI"],["Model Context Protocol (MCP)","MCP"],["Multi-Agent Systems","MultiAgentSystems"],["AI-Assisted Coding","AIAssistedCoding"]],
 10:[["AI Agents for the Enterprise","EnterpriseAIAgents"],["Autonomous Software Pipelines","AutonomousPipelines"],["Harness Engineering","HarnessEngineering"]],
 11:[["LLM Evaluation & Observability","LLMEvaluation"],["AI Ethics & Responsible AI","AIEthics"]],
 12:[["AI Infrastructure","AIInfrastructure"],["Small Models & Local AI","SmallModelsLocalAI"],["MLOps & LLMOps","MLOps"]],
 13:[["AI Security","AISecurity"],["AI Ethics & Responsible AI","AIEthics"]],
 14:[["AI Agents for the Enterprise","EnterpriseAIAgents"],["AI Product Management","AIProductManagement"],["AI for Executives","AIForExecutives"]],
 15:[["LLM Evaluation & Observability","LLMEvaluation"],["AI Economics & Cost Engineering","AIEconomics"],["MLOps & LLMOps","MLOps"]],
 16:[["Agentic AI","AgenticAI"],["Open Source AI Ecosystem","OpenSourceAI"]]
};

const L11 = {
 time:"2-3 hours", level:"Beginner",
 why:"Every FDE task - cleaning a customer's export, calling an API, automating a report, wiring an AI agent - is built from these blocks. Customers judge you on whether your script gives the right number on day one, so these basics must be solid.",
 journey:[
  {t:"Your code is a recipe", d:"Python follows your file from top to bottom, one line at a time - like an SOP that a new joiner follows exactly, with no guessing."},
  {t:"Values get labels", d:"Variables give each piece of shipment data a name: the ID, the weight, the number of pieces, hazardous or not."},
  {t:"Everything has a type", d:"Text, whole numbers, decimals, True/False, or 'nothing yet'. Data from Excel, CSV and `input()` arrives as text, so you convert it before doing maths."},
  {t:"Rules make decisions", d:"`if / elif / else` turns a rate card or a credit policy into code. The first rule that is true wins."},
  {t:"Loops do the boring work", d:"`for` walks through every invoice; `while` retries until something succeeds. This is where automation saves hours of manual work."},
  {t:"Output people can trust", d:"f-strings format rupees, decimals and reports - and validation stops bad data from ever reaching that output."}
 ],
 keyInsights:[
  "`input()`, CSV, Excel and most API fields arrive as text - convert them where they enter, never later.",
  "Read a traceback from the bottom: the last line is what broke, the line above is where.",
  "In an `if / elif` chain only the first true branch runs - put the strictest rule first.",
  "Every `while` loop needs a guaranteed exit: a counter, a timeout or a `break`.",
  "Floats are fine for weights; money needs rounding for display and `Decimal` or paise for accounting.",
  "Keep business rates in named CAPITAL constants at the top so they can be changed safely.",
  "Validate before you calculate: a wrong number on day one costs more customer trust than a crash."
 ],
 glossary:[
  {term:"Interpreter",def:"The program (CPython) that reads your Python code and runs it."},
  {term:"Bytecode",def:"Simple instructions Python creates from your code before the virtual machine runs them."},
  {term:"Traceback",def:"Python's error report: where the program stopped and why. Read it from the bottom up."},
  {term:"Variable",def:"A name that points to a value, like `invoice_amount = 15000`."},
  {term:"Dynamic typing",def:"Python decides a value's type while the program runs; you never declare it."},
  {term:"Constant",def:"A value that should never change, written in CAPITALS by convention, like `GST_RATE`."},
  {term:"int / float",def:"Whole numbers / numbers with a decimal point."},
  {term:"str",def:"Text, written inside quotes."},
  {term:"bool",def:"`True` or `False`."},
  {term:"None",def:"Python's value for 'nothing' or 'not set yet'."},
  {term:"Type conversion",def:"Changing a value from one type to another with `int()`, `float()` or `str()`. Also called casting."},
  {term:"f-string",def:"Text starting with `f` where `{ }` places hold variables, like `f\"Total {amount:,.2f}\"`."},
  {term:"Floor division (//)",def:"Division that drops the remainder: `17 // 5` is 3."},
  {term:"Modulo (%)",def:"The remainder after division: `17 % 5` is 2."},
  {term:"Conditional",def:"An `if / elif / else` block that runs different code depending on a condition."},
  {term:"Loop",def:"Code that repeats: `for` over items, `while` until a condition is False."},
  {term:"break / continue",def:"`break` leaves a loop; `continue` skips to the next round."},
  {term:"Infinite loop",def:"A loop whose condition never becomes False, so it never ends."},
  {term:"stdin",def:"Standard input: the values a program reads, for example through `input()`."}
 ],
 objectives:[
  "Explain how Python runs your code and how to read a traceback",
  "Store business data in variables using int, float, str, bool and None",
  "Convert types safely, knowing that `input()` and most file data arrive as text",
  "Format clean output with f-strings, including money with commas and 2 decimals",
  "Use arithmetic, comparison and logical operators to express business rules",
  "Write decisions with `if / elif / else` and repeat work with `for` and `while` loops",
  "Build, test and debug a small shipment charge calculator end to end"
 ],
 concepts:[
  {title:"How Python runs your code", check:{q:"A file has a SyntaxError on line 10. What runs?",o:["Lines 1 to 9","Nothing - the file never starts","Only the print lines","Everything except line 10"],a:1,why:"Syntax is checked before anything runs, so a SyntaxError stops the whole file."}, body:"Python reads your file from top to bottom, one line at a time. The interpreter (CPython) first turns your code into bytecode, then a virtual machine runs it. If a line fails, Python stops and prints a **traceback**. Read it from the bottom up: the last line says *what* went wrong, the line above says *where*.", code:R`print("Step 1: read the Excel export")
print("Step 2: check the totals")
print("Step 3: send the report")`},
  {title:"Indentation is the grammar", check:{q:"In the snippet, when does print(\"Done\") run?",o:["Only for heavy shipments","Always","Never","Only when weight is 0"],a:1,why:"It is not indented under the if, so it runs every time."}, body:"Python uses 4 spaces, not `{ }`, to group lines. Every line that ends with `:` (like `if`, `for`, `while`) needs an indented block under it. Wrong indentation gives an `IndentationError` - or worse, logic that silently runs at the wrong time.", code:R`if weight_kg > 1000:
    print("Heavy shipment")     # inside the if
    print("Book a bigger truck")  # inside the if
print("Done")                     # always runs`},
  {title:"Variables are labels on values", check:{q:"Which is the best name for an invoice total?",o:["x","InvoiceTotal!","invoice_total","1total"],a:2,why:"snake_case, says the business meaning, and starts with a letter."}, body:"A variable is a name that points to a value. You don't declare a type - Python decides it when the code runs (this is called **dynamic typing**). Use `snake_case` names that say the business meaning: `invoice_amount`, not `x`. Values that never change are **constants** and go in CAPITALS.", code:R`invoice_no = "INV-2041"
invoice_amount = 15000
GST_RATE = 0.18`},
  {title:"Five core data types", check:{q:"What type is `customs_cleared = None`?",o:["str","bool","NoneType","int"],a:2,why:"None has its own type, NoneType - it means no value yet."}, body:"`int` for whole numbers (pieces, days), `float` for decimals (weight, rates), `str` for text (IDs, names), `bool` for True/False (is_paid), and `None` for 'no value yet' (customs not cleared). Check any value with `type()`.", code:R`pieces = 12            # int
weight_kg = 1250.5     # float
shipment_id = "SHP-1"  # str
is_paid = False        # bool
eta = None             # None`},
  {title:"Type conversion", check:{q:"`qty = \"5\"`. What is `qty + qty`?",o:["10","\"55\"","An error","5"],a:1,why:"Both are text, so + joins them. Convert with int() first."}, body:"Data from users, Excel, CSV files and APIs very often arrives as **text**. `input()` always returns a `str`. Convert with `int()`, `float()` and `str()`. Watch out: `\"5\" + \"5\"` gives `\"55\"`, and `bool(\"False\")` is `True` because any non-empty text is True.", code:R`qty = "5"
print(qty + qty)            # 55  (text joined)
print(int(qty) + int(qty))  # 10  (real maths)`},
  {title:"Strings and f-strings", check:{q:"What does `f\"{1234.5:,.2f}\"` show?",o:["1234.5","1,234.50","1.234,50","1,234.5"],a:1,why:"Comma adds thousands separators; .2f forces two decimals."}, body:"Put an `f` before the quotes and you can drop variables inside `{ }`. Add a format after a colon: `{amount:,.2f}` shows 1,234.50. Handy methods: `.strip()` removes extra spaces, `.upper()` / `.lower()`, `.replace()`, and slicing like `text[:3]`.", code:R`raw = "  shp-1001 "
clean = raw.strip().upper()
amount = 1234.5
print(f"{clean}: Rs {amount:,.2f}")   # SHP-1001: Rs 1,234.50`},
  {title:"Operators", check:{q:"17 boxes, 5 per pallet. Which gives the boxes left over?",o:["17 / 5","17 // 5","17 % 5","17 ** 5"],a:2,why:"% gives the remainder: 17 = 3 x 5 + 2."}, body:"Arithmetic: `+ - *`, `/` (always gives a float), `//` whole division, `%` remainder, `**` power. Comparison: `== != > < >= <=` give a bool. Logic: `and`, `or`, `not`. Use `is` only to check `None`.", code:R`boxes = 17
per_pallet = 5
print(boxes // per_pallet, "full pallets")   # 3
print(boxes % per_pallet, "boxes left over") # 2`},
  {title:"Decisions: if / elif / else", check:{q:"With `days_overdue = 75`, what is `status`?",o:["OK","Send reminder","Escalate","Both"],a:2,why:"75 > 60 is the first true condition, so the rest are skipped."}, body:"Python checks conditions top to bottom and runs only the **first** one that is True, then skips the rest. So order matters - put the strictest condition first.", code:R`days_overdue = 75
if days_overdue > 60:
    status = "Escalate"
elif days_overdue > 30:
    status = "Send reminder"
else:
    status = "OK"`},
  {title:"Loops: for and while", check:{q:"How many times does `for n in range(1, 4)` run?",o:["4","3","1","5"],a:1,why:"range(1, 4) gives 1, 2, 3 - the end is excluded."}, body:"`for` repeats once per item - each invoice in a list, or each number in `range(1, 6)` (that gives 1 to 5; the end is excluded). `while` repeats as long as a condition is True - use it when you don't know the count, like retries. Make sure the condition can become False. `break` exits the loop; `continue` jumps to the next round.", code:R`for n in range(1, 4):
    print("Container", n)

tries = 0
while tries < 3:
    tries += 1`},
  {title:"A first look at lists", check:{q:"What is `len([12, 45, 30])`?",o:["2","3","87","45"],a:1,why:"len counts items, not their sum."}, body:"A list holds many values in order: `[12, 45, 30]`. `len()` counts the items and a `for` loop walks through them. That's all you need today - Lesson 1.2 goes deep into lists, dictionaries and more.", code:R`invoice_days = [12, 45, 30]
print(len(invoice_days))   # 3`},
  {title:"Money and floats", check:{q:"How should accounting code store rupee amounts?",o:["float","Decimal or whole paise as int","str","bool"],a:1,why:"Floats have tiny binary errors; Decimal or integer paise are exact."}, body:"Computers store decimals in binary, so `0.1 + 0.2` gives `0.30000000000000004`. For display use `round(x, 2)` or `:.2f`. For real accounting, use the `decimal` module or store amounts in paise as integers - a one-paisa mismatch can break an ERP reconciliation.", code:R`print(0.1 + 0.2)            # 0.30000000000000004
print(round(0.1 + 0.2, 2))  # 0.3`}
 ],
 diagrams:[
  {title:"How Python runs your code", nodes:[{label:"main.py",sub:"your source code"},{label:"Compile",sub:"syntax checked, SyntaxError stops here"},{label:"Bytecode",sub:"simple instructions (.pyc)"},{label:"Python VM",sub:"runs it line by line"},{label:"Output or Traceback",sub:"print results or the error"}], note:"A SyntaxError means nothing ran at all. A runtime error (TypeError, ValueError) means every line before it already ran - check what was printed."},
  {title:"Input, process, output: the shape of every automation script", nodes:[{label:"Input",sub:"input(), Excel, CSV, API"},{label:"Convert & validate",sub:"int(), float(), checks"},{label:"Business rules",sub:"if / elif, loops"},{label:"Output",sub:"print, report, file, API call"}], note:"Most bugs live in the second box. Validate data where it enters, before any number reaches the customer."},
  {title:"Where this sits in an FDE engagement", nodes:[{label:"Customer system",sub:"ERP / TMS / WMS export"},{label:"Your Python",sub:"clean, convert, apply rules"},{label:"Trusted numbers",sub:"report, dashboard, AI input"},{label:"Business user",sub:"makes a decision"}], note:"Later modules replace the boxes with APIs, databases and LLMs - but the flow stays the same."}
 ],
 examples:[
  {title:"Variables and types", explain:"Store one shipment's details and check each type.", code:R`shipment_id = "SHP-1001"
weight_kg = 1250.5
pieces = 12
is_hazardous = False
customs_cleared = None

print(type(shipment_id), type(weight_kg), type(pieces))
print(type(is_hazardous), type(customs_cleared))
print(f"Shipment {shipment_id}: {pieces} pcs, {weight_kg} kg")`, stdin:""},
  {title:"Freight charge with if / elif / else", explain:"A weight-slab surcharge plus 18% GST - a real rate-card rule.", code:R`weight_kg = 1250.5
rate_per_kg = 85.0   # INR per kg

if weight_kg <= 100:
    surcharge = 0
elif weight_kg <= 1000:
    surcharge = 500
else:
    surcharge = 1500

freight = weight_kg * rate_per_kg + surcharge
gst = freight * 0.18
total = round(freight + gst, 2)

print(f"Freight : ₹{freight:,.2f}")
print(f"GST 18% : ₹{gst:,.2f}")
print(f"Total   : ₹{total:,.2f}")`, stdin:""},
  {title:"for loop: find overdue invoices", explain:"Walk through invoice ages and count the overdue ones.", code:R`invoice_days = [12, 45, 30, 61, 5, 90]
overdue = 0

for days in invoice_days:
    if days > 30:
        overdue += 1
        print(f"Overdue: {days} days")

print(f"{overdue} of {len(invoice_days)} invoices are overdue")`, stdin:""},
  {title:"while loop: retry a carrier API", explain:"Repeat until success or a maximum number of attempts - a pattern you will use for every flaky integration.", code:R`attempt = 1
max_attempts = 3
success = False

while attempt <= max_attempts and not success:
    print(f"Calling carrier API... attempt {attempt}")
    if attempt == 3:        # pretend it works on the 3rd try
        success = True
    attempt += 1

print("Connected!" if success else "Failed after retries")`, stdin:""},
  {title:"input() and type conversion", explain:"Change the values in the Input box and run again. input() gives text, so we convert before doing maths.", code:R`name = input("Customer name: ").strip().title()
qty_text = input("Cartons: ")
rate_text = input("Rate per carton: ")

print(qty_text + qty_text, "<- text joined, not added!")
qty = int(qty_text)
rate = float(rate_text)
print(f"{name}: {qty} cartons x ₹{rate:,.2f} = ₹{qty * rate:,.2f}")`, stdin:"  ravi traders\n40\n125.5"}
 ],
 steps:[
  {title:"Set up your machine", body:"Install Python 3.12 or newer from python.org (on Windows tick **Add python.exe to PATH**). Install VS Code and its Python extension. Open a terminal, check the version, and create a project folder.", code:R`python --version
mkdir fde-module1
cd fde-module1
code charge_checker.py`},
  {title:"Put the rules at the top as constants", body:"Rates that business users may change go first, in CAPITALS, so anyone can find and update them without reading the logic.", code:R`RATE_PER_KG = 85.0      # INR per kg
GST_RATE = 0.18
HAZ_SURCHARGE = 0.20    # +20% for hazardous goods`},
  {title:"Read input and convert it", body:"`input()` returns text. Use `.strip()` to remove spaces users type by accident, then convert the weight to `float`.", code:R`shipment_id = input("Shipment ID: ").strip().upper()
weight_text = input("Weight in kg: ").strip()`},
  {title:"Validate before you calculate", body:"Reject text and zero or negative weights. FDE rule: bad data must never reach a number the customer sees. (Proper `try/except` comes in Lesson 1.4.)", code:R`if not weight_text.replace(".", "", 1).isdigit():
    print("Weight must be a number")
weight = float(weight_text)
if weight <= 0:
    print("Weight must be more than 0")`},
  {title:"Apply the business rules", body:"A slab surcharge with `if / elif / else`, then +20% when the goods are hazardous.", code:R`if weight <= 100:
    slab = 0
elif weight <= 1000:
    slab = 500
else:
    slab = 1500
freight = weight * RATE_PER_KG + slab
if hazardous:
    freight = freight * (1 + HAZ_SURCHARGE)`},
  {title:"Calculate and format the result", body:"Add GST, round to 2 decimals, and show the rupee amount with commas.", code:R`gst = freight * GST_RATE
total = round(freight + gst, 2)
print(f"{shipment_id}: ₹{total:,.2f}")`},
  {title:"Run, then test the edge cases", body:"Here is the full program with a `while` loop that keeps going until you type `done`. Test inputs are already in the Input box. Then try your own: 100, 100.01, 1000, 0, -5 and `abc`. Predict each answer **before** you run it.", run:true, code:R`# Shipment Charge Checker v1
RATE_PER_KG = 85.0      # INR per kg
GST_RATE = 0.18
HAZ_SURCHARGE = 0.20    # +20% for hazardous goods

grand_total = 0.0
count = 0

while True:
    shipment_id = input("Shipment ID (or 'done'): ").strip().upper()
    if shipment_id == "DONE":
        break

    weight_text = input("Weight in kg: ").strip()
    if not weight_text.replace(".", "", 1).isdigit():
        print("  x Weight must be a number. Skipping.\n")
        continue
    weight = float(weight_text)
    if weight <= 0:
        print("  x Weight must be more than 0. Skipping.\n")
        continue

    hazardous = input("Hazardous? (y/n): ").strip().lower() == "y"

    if weight <= 100:
        slab = 0
    elif weight <= 1000:
        slab = 500
    else:
        slab = 1500

    freight = weight * RATE_PER_KG + slab
    if hazardous:
        freight = freight * (1 + HAZ_SURCHARGE)
    gst = freight * GST_RATE
    total = round(freight + gst, 2)

    grand_total += total
    count += 1
    print(f"  OK {shipment_id}: freight ₹{freight:,.2f} + GST ₹{gst:,.2f} = ₹{total:,.2f}\n")

print(f"Processed {count} shipments. Grand total: ₹{grand_total:,.2f}")`, stdin:"shp1001\n250\nn\nshp1002\n1200\ny\nshp1003\nabc\ndone"}
 ],
 debug:[
  {title:"The invoice message crashes", task:"This should print `Invoice INV-2041 amount is 15000`, but it stops with an error. Read the traceback, then fix it.", code:R`invoice_no = "INV-2041"
amount = 15000
print("Invoice " + invoice_no + " amount is " + amount)`, stdin:"", hint:"Look at the last line of the traceback: you can't use + between str and int. Convert with str(), or use an f-string.", checks:[{inc:"Invoice INV-2041 amount is 15000"}], solution:R`invoice_no = "INV-2041"
amount = 15000
print(f"Invoice {invoice_no} amount is {amount}")`},
  {title:"One container is missing", task:"The yard has containers 1 to 5, but the list stops at 4. Make it print all five.", code:R`# Print container numbers 1 to 5
for i in range(1, 5):
    print("Container", i)`, stdin:"", hint:"range(start, end) stops BEFORE end.", checks:[{inc:"Container 1"},{inc:"Container 5"},{cnt:["Container",5]}], solution:R`for i in range(1, 6):
    print("Container", i)`},
  {title:"40 + 60 pallets = 4060?", task:"Truck A has 40 pallets, truck B has 60. The total should be 100 (inputs are in the Input box).", code:R`pallets_a = input("Pallets in truck A: ")
pallets_b = input("Pallets in truck B: ")
print("Total pallets:", pallets_a + pallets_b)`, stdin:"40\n60", hint:"input() always returns text. What does \"40\" + \"60\" give?", checks:[{inc:"Total pallets: 100"}], solution:R`pallets_a = int(input("Pallets in truck A: "))
pallets_b = int(input("Pallets in truck B: "))
print("Total pallets:", pallets_a + pallets_b)`},
  {title:"75 days overdue but only a reminder", task:"Invoices over 60 days must be escalated. This one is 75 days old but the code says `Reminder`. No error - just wrong logic.", code:R`days_overdue = 75
if days_overdue > 30:
    status = "Reminder"
elif days_overdue > 60:
    status = "Escalate to manager"
else:
    status = "OK"
print(status)`, stdin:"", hint:"Python runs only the FIRST true branch. Is 75 > 30?", checks:[{inc:"Escalate to manager"}], solution:R`days_overdue = 75
if days_overdue > 60:
    status = "Escalate to manager"
elif days_overdue > 30:
    status = "Reminder"
else:
    status = "OK"
print(status)`},
  {title:"The retry loop never stops", task:"It should try 3 times and then print `Done`. Instead it runs forever (the runner will stop it for you).", code:R`retries = 0
while retries < 3:
    print("Retrying SAP connection...")
print("Done")`, stdin:"", hint:"What changes `retries` inside the loop? Nothing - so the condition is always True.", checks:[{cnt:["Retrying SAP connection",3]},{inc:"Done"}], solution:R`retries = 0
while retries < 3:
    print("Retrying SAP connection...")
    retries += 1
print("Done")`}
 ],
 interview:[
  {q:"Python is called an interpreted, dynamically typed language. What does that mean in practice?", points:["The interpreter turns code into bytecode and runs it line by line - no separate build step","Types are decided at runtime; you don't declare them","Benefit: fast to write and try ideas","Risk: type errors appear only when that line runs","Reduce risk with input validation, type hints and tests"], model:"Interpreted means I don't build a separate executable - the Python interpreter turns my code into bytecode and runs it line by line, so I can try ideas very quickly. Dynamically typed means I don't declare types; Python decides them when the code runs. That makes scripting fast, but a type mistake - like adding text to a number - only shows up when that exact line runs. So in customer projects I validate inputs early, and add type hints and tests to catch those problems before production."},
  {q:"What is the difference between == and is? When should you use is?", points:["== compares values","is compares identity - the same object in memory","Two equal lists are == but not is","Use is for None (and other singletons)","Using is for numbers or strings can work by accident and break later"], model:"Double-equals compares values - are these two things equal? The is keyword checks identity - are they the exact same object in memory? Two lists with the same items are equal but they are not the same object. In practice I use is only for None, like 'if result is None', and double-equals for everything else, because is on numbers or strings can work by luck and then fail in production."},
  {q:"Why does 0.1 + 0.2 not equal 0.3, and how would you handle money in a billing system?", points:["Floats are binary; 0.1 can't be stored exactly","Tiny errors: 0.30000000000000004","Round only for display","Use Decimal or integer paise for real money","Mismatches break reconciliation with the ERP"], model:"Floats are stored in binary, and numbers like 0.1 can't be stored exactly, so tiny errors appear - 0.1 plus 0.2 gives 0.30000000000000004. For display I round to two decimals, but for real billing I use the decimal module, or store amounts as whole paise in integers, so totals match the ERP to the last paisa. In a finance integration even a one-paisa difference breaks reconciliation, so this really matters."},
  {q:"When do you use a for loop versus a while loop? Give a real example.", points:["for: you know what you're looping over (list, rows, range)","while: repeat until a condition changes, count unknown","Example: for each invoice; while retrying an API","A while loop needs a guaranteed exit (counter, timeout)","break / continue to control flow"], model:"I use a for loop when I know what I'm going through - every invoice in a list, every row in a file. I use a while loop when I repeat until something changes and I don't know how many times - like retrying a carrier API until it succeeds or I hit a maximum number of attempts. With while, I always build in an exit, like a counter or a timeout, otherwise it can run forever and hang the integration."},
  {q:"Customer scenario: the ops manager says your script shows 4060 total pallets instead of 100. How do you debug it, and what do you tell them?", points:["Reproduce with the same input first","4060 from 40 and 60 suggests text joined, not numbers added","Confirm with print(type(x))","Fix by converting where the data enters, and validate","Add a test; explain the cause and fix simply to the customer"], model:"First I'd reproduce it with the same input. 4060 from 40 and 60 looks like two pieces of text joined together, not numbers added - so I'd print the values with type() to confirm they're strings. Data from input(), CSV files or APIs often arrives as text, so I'd convert to int right where it enters and validate it. Then I'd add a test for that case. To the manager I'd say: we found it, the numbers were read as text, it's fixed and checked, and here's the corrected report."}
 ],
 assignment:{
  title:"Freight Invoice Validator",
  brief:"The finance team at a freight forwarder sends you five open invoices. Before they go to the customer, you must catch invalid amounts, decide a follow-up status for each, add 18% GST and print a summary the team can trust.",
  req:["Loop through every invoice using `range(len(invoice_ids))` (you'll learn zip in Lesson 1.2)","If an amount is 0 or less, print `<id> | INVALID amount` and skip it with `continue`","Status: more than 60 days open is `ESCALATE`, more than 30 is `REMINDER`, otherwise `OK`","Add 18% GST and print one line per valid invoice with the ₹ amount, commas and 2 decimals","At the end print the number of valid invoices, the number of escalations, and the grand total with GST","Use constants for rates and clear snake_case names"],
  starter:R`# Freight Invoice Validator - Assignment 1.1
invoice_ids = ["INV-101", "INV-102", "INV-103", "INV-104", "INV-105"]
amounts     = [12000, -500, 98000.5, 0, 45000]
days_open   = [10, 40, 75, 5, 31]

GST_RATE = 0.18

# TODO 1: create counters: valid_count, escalations, grand_total

# TODO 2: loop through every invoice using range(len(invoice_ids))
#   TODO 3: if amount <= 0 -> print "<id> | INVALID amount" and continue
#   TODO 4: status: > 60 days ESCALATE, > 30 days REMINDER, else OK
#   TODO 5: add GST, update counters, print one formatted line

# TODO 6: print the summary
`,
  stdin:"",
  expected:R`INV-101 | ₹14,160.00 | OK
INV-102 | INVALID amount
INV-103 | ₹115,640.59 | ESCALATE
INV-104 | INVALID amount
INV-105 | ₹53,100.00 | REMINDER
Valid invoices: 3
Escalations: 1
Grand total with GST: ₹182,900.59`,
  checks:[{inc:"INVALID"},{inc:"ESCALATE"},{inc:"REMINDER"},{any:["115,640.59","115640.59"]},{any:["182,900.59","182900.59"]}],
  solution:R`invoice_ids = ["INV-101", "INV-102", "INV-103", "INV-104", "INV-105"]
amounts     = [12000, -500, 98000.5, 0, 45000]
days_open   = [10, 40, 75, 5, 31]

GST_RATE = 0.18
ESCALATE_DAYS = 60
REMINDER_DAYS = 30

valid_count = 0
escalations = 0
grand_total = 0.0

for i in range(len(invoice_ids)):
    inv_id = invoice_ids[i]
    amount = amounts[i]
    days = days_open[i]

    if amount <= 0:
        print(f"{inv_id} | INVALID amount")
        continue

    if days > ESCALATE_DAYS:
        status = "ESCALATE"
        escalations += 1
    elif days > REMINDER_DAYS:
        status = "REMINDER"
    else:
        status = "OK"

    total = round(amount * (1 + GST_RATE), 2)
    grand_total += total
    valid_count += 1
    print(f"{inv_id} | ₹{total:,.2f} | {status}")

print(f"Valid invoices: {valid_count}")
print(f"Escalations: {escalations}")
print(f"Grand total with GST: ₹{grand_total:,.2f}")`
 },
 quiz:[
  {q:"What is `type(3.0)`?", o:["int","float","str","decimal"], a:1, why:"Any number with a decimal point is a float, even when the decimal part is 0."},
  {q:"What does `input()` return when the user types 25?", o:["An int","Whatever type the user meant","Always a str","A bool"], a:2, why:"input() always returns text; convert it with int() or float()."},
  {q:"What is `17 // 5`?", o:["3.4","3","2","4"], a:1, why:"// is whole (floor) division - it drops the remainder."},
  {q:"What is `17 % 5`?", o:["2","3","3.4","0"], a:0, why:"% gives the remainder: 17 = 3 x 5 + 2."},
  {q:"What does `print(\"5\" + \"5\")` show?", o:["10","55","An error","5 5"], a:1, why:"Both values are text, so + joins them."},
  {q:"What does `list(range(1, 5))` give?", o:["[1, 2, 3, 4, 5]","[1, 2, 3, 4]","[0, 1, 2, 3, 4]","[2, 3, 4, 5]"], a:1, why:"range stops before the end value."},
  {q:"What is the best way to check that `x` has no value?", o:["if x == None:","if x is None:","if x = None:","if None(x):"], a:1, why:"None is a single object, so check identity with is."},
  {q:"Which keyword jumps straight to the next round of a loop?", o:["break","pass","continue","skip"], a:2, why:"continue skips the rest of this round; break leaves the loop entirely."},
  {q:"What does `f\"{1234.5:,.2f}\"` produce?", o:["1234.50","1,234.50","1,234.5","Rs 1,234.50"], a:1, why:", adds thousands separators and .2f forces two decimals."},
  {q:"`days = 75`, then `if days > 30: print(\"Reminder\")` and `elif days > 60: print(\"Escalate\")`. What prints?", o:["Escalate","Reminder","Both","Nothing"], a:1, why:"The first true condition wins and the rest are skipped."},
  {q:"What is `bool(\"False\")`?", o:["False","True","An error","None"], a:1, why:"Any non-empty string is True, even the text \"False\"."},
  {q:"What makes a `while` loop run forever?", o:["Using break","Its condition never becomes False","Using range()","Indenting with 4 spaces"], a:1, why:"Something inside the loop must eventually make the condition False."}
 ]
};

const PLACEMENT=[
 {m:0,q:"What does `len(\"SHP-1\")` return?",o:["4","5","1","An error"],a:1,why:"len counts characters: S, H, P, -, 1."},
 {m:0,q:"Which fits 'retry an API until it works, at most 3 times'?",o:["for item in a list","A while loop with a counter","if / else","A dictionary"],a:1,why:"A while loop repeats until success, and the counter guarantees an exit."},
 {m:1,q:"Which SQL keyword filters rows?",o:["ORDER BY","WHERE","GROUP BY","SELECT"],a:1,why:"WHERE keeps only rows that match a condition."},
 {m:1,q:"To total invoice amounts per customer you use...",o:["JOIN","GROUP BY with SUM","LIMIT","DISTINCT"],a:1,why:"GROUP BY makes one group per customer; SUM adds the amounts."},
 {m:2,q:"What does `git commit` do?",o:["Uploads code to GitHub","Saves a snapshot in your local repository","Deletes your changes","Creates a branch"],a:1,why:"Commit saves locally; push uploads."},
 {m:3,q:"An API answers with HTTP 401. What does it usually mean?",o:["Not found","Not authenticated","The server crashed","Success"],a:1,why:"401 means your credentials are missing or wrong."},
 {m:3,q:"Which HTTP method usually creates a new record?",o:["GET","POST","DELETE","HEAD"],a:1,why:"POST sends data to create something new."},
 {m:4,q:"Why write automated tests?",o:["To make code longer","To catch regressions before customers do","Tests replace logging","They are only for big companies"],a:1,why:"Tests prove the code still works after every change."},
 {m:5,q:"In ETL, the T stands for...",o:["Transfer","Transform","Test","Table"],a:1,why:"Extract, Transform, Load."},
 {m:6,q:"Predicting whether an invoice will be paid late (yes or no) is...",o:["Regression","Classification","Clustering","Not machine learning"],a:1,why:"A yes/no label is a classification problem."},
 {m:7,q:"Raising the temperature in an LLM call makes the output...",o:["More random","Shorter","More accurate","Cheaper"],a:0,why:"Temperature controls randomness in token choice."},
 {m:8,q:"RAG mainly helps an LLM...",o:["Run faster","Answer from your own documents","Train new weights","Draw images"],a:1,why:"Retrieval adds relevant document chunks to the prompt."},
 {m:9,q:"What makes an LLM app an agent?",o:["It has a chat box","It decides on and calls tools in a loop","It is written in Python","It is fine-tuned"],a:1,why:"Agents plan, call tools, read results and repeat."},
 {m:12,q:"A Docker image is...",o:["A running server","A packaged template of an app and its dependencies","A database","A backup of a laptop"],a:1,why:"Containers are started from images."},
 {m:13,q:"Where should an API key live?",o:["In the code on GitHub","In an environment variable or secrets manager","In front-end JavaScript","In a chat message"],a:1,why:"Secrets stay out of code and out of the browser."},
 {m:14,q:"What is the first step in an FDE customer engagement?",o:["Write code","Discovery: understand the workflow and the real problem","Pick a model","Deploy"],a:1,why:"You can't solve a problem you haven't understood."}
];
/* Lessons that match a Selfmade Ninja Academy course - watch it there, practise on SNA Labs */
const SN = {"3.5":"Systems Engineering for the AI Era","3.6":"Systems Engineering for the AI Era","4.6":"Master AI Agents - PRO","5.5":"Systems Engineering for the AI Era","5.6":"Systems Engineering for the AI Era","8.3":"Master AI Agents","9.2":"Master AI Agents","10.3":"Master AI Agents - PRO","10.6":"Systems Engineering for the AI Era","10.7":"Master AI Agents","10.8":"Master AI Agents","10.9":"Master AI Agents - PRO","10.10":"Master AI Agents - PRO","10.11":"Master AI Agents - PRO","11.5":"Master AI Agents","11.6":"Master AI Agents","11.7":"Master AI Agents","12.5":"Systems Engineering for the AI Era","13.1":"Systems Engineering for the AI Era","13.5":"Master AI Agents","13.6":"Systems Engineering for the AI Era","13.7":"Systems Engineering for the AI Era","13.8":"Systems Engineering for the AI Era","13.9":"Systems Engineering for the AI Era","13.10":"Systems Engineering for the AI Era","13.11":"Systems Engineering for the AI Era","14.5":"Cybersecurity in the Age of AI","14.6":"Cybersecurity in the Age of AI","14.7":"Cybersecurity in the Age of AI","14.8":"Cybersecurity in the Age of AI","14.9":"Cybersecurity in the Age of AI","16.1":"Master AI Agents - PRO"};
return {COURSE,TRACKS,ATLAS,ATL,L11,PLACEMENT,SN};})();
