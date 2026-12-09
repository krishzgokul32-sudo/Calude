/* FDE Path Academy - SQL Lab and coding practice content */
window.FDE_LABS=(()=>{const R=String.raw;

/* ---------- SQL Lab: a small freight-forwarding database ---------- */
const SQLDB=R`
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, city TEXT, segment TEXT);
CREATE TABLE carriers (carrier_id INTEGER PRIMARY KEY, name TEXT, mode TEXT);
CREATE TABLE shipments (shipment_id TEXT PRIMARY KEY, customer_id INTEGER, carrier_id INTEGER, origin TEXT, destination TEXT, mode TEXT, weight_kg REAL, ship_date TEXT, delivered_date TEXT, status TEXT);
CREATE TABLE invoices (invoice_id TEXT PRIMARY KEY, shipment_id TEXT, amount REAL, gst REAL, issued_date TEXT, paid_date TEXT);
INSERT INTO customers VALUES
 (1,'Ravi Traders','Chennai','SME'),(2,'Bharat Steel Ltd','Mumbai','Enterprise'),(3,'Kaveri Textiles','Coimbatore','SME'),
 (4,'Gulf Foods LLC','Dubai','Enterprise'),(5,'Sri Lakshmi Exports','Chennai','SME'),(6,'Nova Pharma','Hyderabad','Enterprise'),
 (7,'Metro Electronics','Bengaluru','Mid-market'),(8,'Coastal Agro Traders','Kochi','SME');
INSERT INTO carriers VALUES (1,'BlueDart Air','Air'),(2,'Maersk Line','Sea'),(3,'TCI Freight','Road'),(4,'Emirates SkyCargo','Air');
INSERT INTO shipments VALUES
 ('SHP-1001',1,3,'Chennai','Bengaluru','Road',820,'2026-09-02','2026-09-04','Delivered'),
 ('SHP-1002',2,2,'Mumbai','Dubai','Sea',15400,'2026-09-05','2026-09-19','Delivered'),
 ('SHP-1003',4,4,'Dubai','Chennai','Air',640,'2026-09-08','2026-09-09','Delivered'),
 ('SHP-1004',3,3,'Coimbatore','Chennai','Road',1250,'2026-09-10','2026-09-11','Delivered'),
 ('SHP-1005',6,1,'Hyderabad','Mumbai','Air',310,'2026-09-12','2026-09-13','Delivered'),
 ('SHP-1006',2,2,'Mumbai','Jebel Ali','Sea',22800,'2026-09-15',NULL,'In Transit'),
 ('SHP-1007',5,1,'Chennai','Delhi','Air',150,'2026-09-18','2026-09-19','Delivered'),
 ('SHP-1008',7,3,'Bengaluru','Chennai','Road',2100,'2026-09-20','2026-09-23','Delivered'),
 ('SHP-1009',4,2,'Dubai','Mumbai','Sea',18000,'2026-09-25',NULL,'In Transit'),
 ('SHP-1010',1,3,'Chennai','Hyderabad','Road',960,'2026-10-01','2026-10-03','Delivered'),
 ('SHP-1011',6,4,'Hyderabad','Dubai','Air',480,'2026-10-03',NULL,'In Transit'),
 ('SHP-1012',3,3,'Coimbatore','Kochi','Road',700,'2026-10-06','2026-10-07','Delivered'),
 ('SHP-1013',2,1,'Mumbai','Chennai','Air',220,'2026-10-09','2026-10-10','Delivered'),
 ('SHP-1014',5,2,'Chennai','Singapore','Sea',9800,'2026-10-12',NULL,'Delayed'),
 ('SHP-1015',1,3,'Chennai','Coimbatore','Road',1500,'2026-10-15','2026-10-16','Delivered'),
 ('SHP-1016',4,4,'Dubai','Hyderabad','Air',530,'2026-10-18','2026-10-19','Delivered'),
 ('SHP-1017',7,1,'Bengaluru','Mumbai','Air',90,'2026-10-21',NULL,'In Transit'),
 ('SHP-1018',6,3,'Hyderabad','Chennai','Road',1800,'2026-10-24',NULL,'Delayed');
INSERT INTO invoices VALUES
 ('INV-501','SHP-1001',24000,4320,'2026-09-04','2026-09-20'),('INV-502','SHP-1002',310000,55800,'2026-09-19','2026-10-15'),
 ('INV-503','SHP-1003',96000,17280,'2026-09-09','2026-09-30'),('INV-504','SHP-1004',31000,5580,'2026-09-11',NULL),
 ('INV-505','SHP-1005',42000,7560,'2026-09-13','2026-09-25'),('INV-506','SHP-1006',455000,81900,'2026-09-16',NULL),
 ('INV-507','SHP-1007',21500,3870,'2026-09-19','2026-10-02'),('INV-508','SHP-1008',58000,10440,'2026-09-23',NULL),
 ('INV-509','SHP-1009',372000,66960,'2026-09-26',NULL),('INV-510','SHP-1010',27500,4950,'2026-10-03','2026-10-20'),
 ('INV-511','SHP-1011',71000,12780,'2026-10-04',NULL),('INV-512','SHP-1012',19500,3510,'2026-10-07','2026-10-25'),
 ('INV-513','SHP-1013',33000,5940,'2026-10-10','2026-10-28'),('INV-514','SHP-1014',198000,35640,'2026-10-13',NULL),
 ('INV-515','SHP-1015',39000,7020,'2026-10-16',NULL),('INV-516','SHP-1016',78000,14040,'2026-10-19','2026-11-05');
`;
const SQLTABLES=["customers","carriers","shipments","invoices"];
const SQLEX=[
 {t:"See every customer",lvl:"Easy",c:"SELECT",task:"Show all columns of every row in the `customers` table.",hints:["`SELECT *` returns every column.","SELECT * FROM table_name;"],sol:"SELECT * FROM customers;"},
 {t:"Customers in Chennai",lvl:"Easy",c:"WHERE",task:"Show the `name` and `segment` of customers whose `city` is Chennai.",hints:["Pick the two columns after SELECT.","Filter with WHERE city = 'Chennai' - text needs single quotes."],sol:"SELECT name, segment FROM customers WHERE city = 'Chennai';"},
 {t:"Heaviest shipments first",lvl:"Easy",c:"ORDER BY",ordered:true,task:"Show `shipment_id` and `weight_kg` for shipments over 1000 kg, heaviest first.",hints:["Filter with WHERE weight_kg > 1000.","Sort with ORDER BY weight_kg DESC."],sol:"SELECT shipment_id, weight_kg FROM shipments WHERE weight_kg > 1000 ORDER BY weight_kg DESC;"},
 {t:"Shipments by status",lvl:"Easy",c:"GROUP BY",task:"Count how many shipments there are for each `status`. Return `status` and the count.",hints:["COUNT(*) counts rows.","GROUP BY status makes one row per status."],sol:"SELECT status, COUNT(*) AS shipments FROM shipments GROUP BY status;"},
 {t:"Total billed",lvl:"Easy",c:"SUM",task:"Return one number: the total of all invoice `amount` values (before GST).",hints:["Use an aggregate function.","SELECT SUM(amount) FROM invoices;"],sol:"SELECT SUM(amount) AS total_billed FROM invoices;"},
 {t:"Air shipments still moving",lvl:"Easy",c:"AND",task:"Show the `shipment_id`, `origin` and `destination` of shipments that go by `Air` and are `In Transit`.",hints:["Combine two conditions with AND.","WHERE mode = 'Air' AND status = 'In Transit'"],sol:"SELECT shipment_id, origin, destination FROM shipments WHERE mode = 'Air' AND status = 'In Transit';"},
 {t:"Find the traders",lvl:"Easy",c:"LIKE",task:"Show the `name` of every customer whose name contains the word `Traders`.",hints:["LIKE matches patterns.","% means any text: LIKE '%Traders%'"],sol:"SELECT name FROM customers WHERE name LIKE '%Traders%';"},
 {t:"Who sent each shipment?",lvl:"Medium",c:"JOIN",task:"Show each `shipment_id` with the customer's `name`.",hints:["Shipments store customer_id; the name lives in customers.","JOIN customers c ON c.customer_id = s.customer_id"],sol:"SELECT s.shipment_id, c.name FROM shipments s JOIN customers c ON c.customer_id = s.customer_id;"},
 {t:"Revenue per customer",lvl:"Medium",c:"JOIN + GROUP BY",ordered:true,task:"Show each customer's `name` and the total invoice `amount` for their shipments, highest total first. Only customers with invoices.",hints:["You need three tables: customers -> shipments -> invoices.","GROUP BY c.name, then ORDER BY the SUM descending."],sol:"SELECT c.name, SUM(i.amount) AS revenue FROM customers c JOIN shipments s ON s.customer_id = c.customer_id JOIN invoices i ON i.shipment_id = s.shipment_id GROUP BY c.name ORDER BY revenue DESC;"},
 {t:"Big unpaid invoices",lvl:"Medium",c:"IS NULL",task:"Show `invoice_id` and `amount` of unpaid invoices (no `paid_date`) worth more than 50,000.",hints:["Missing values are NULL - use IS NULL, not = NULL.","WHERE paid_date IS NULL AND amount > 50000"],sol:"SELECT invoice_id, amount FROM invoices WHERE paid_date IS NULL AND amount > 50000;"},
 {t:"Shipments with no invoice",lvl:"Medium",c:"LEFT JOIN",task:"Find shipments that have no invoice yet. Return their `shipment_id`.",hints:["A LEFT JOIN keeps every shipment, even without a match.","Unmatched rows have NULL in the invoice columns: WHERE i.invoice_id IS NULL"],sol:"SELECT s.shipment_id FROM shipments s LEFT JOIN invoices i ON i.shipment_id = s.shipment_id WHERE i.invoice_id IS NULL;"},
 {t:"Average weight by mode",lvl:"Medium",c:"AVG + ROUND",task:"For each `mode`, show the average `weight_kg` rounded to 1 decimal place.",hints:["AVG(weight_kg) per group.","ROUND(AVG(weight_kg), 1) ... GROUP BY mode"],sol:"SELECT mode, ROUND(AVG(weight_kg), 1) AS avg_weight FROM shipments GROUP BY mode;"},
 {t:"Repeat customers",lvl:"Medium",c:"HAVING",task:"Show the `name` of customers with 3 or more shipments, and their shipment count.",hints:["WHERE filters rows; HAVING filters groups.","GROUP BY c.name HAVING COUNT(*) >= 3"],sol:"SELECT c.name, COUNT(*) AS shipments FROM customers c JOIN shipments s ON s.customer_id = c.customer_id GROUP BY c.name HAVING COUNT(*) >= 3;"},
 {t:"Transit time per carrier",lvl:"Hard",c:"Dates",task:"For delivered shipments, show each carrier `name` and its average transit days (delivered_date minus ship_date), rounded to 1 decimal.",hints:["SQLite date maths: julianday(delivered_date) - julianday(ship_date).","JOIN carriers, filter delivered_date IS NOT NULL, GROUP BY carrier name."],sol:"SELECT ca.name, ROUND(AVG(julianday(s.delivered_date) - julianday(s.ship_date)), 1) AS avg_days FROM shipments s JOIN carriers ca ON ca.carrier_id = s.carrier_id WHERE s.delivered_date IS NOT NULL GROUP BY ca.name;"},
 {t:"Rank customers by revenue",lvl:"Hard",c:"Window function",ordered:true,task:"Show each customer `name`, total invoice `amount`, and their RANK by revenue (1 = highest). Order by rank.",hints:["First total revenue per customer (like exercise 9).","RANK() OVER (ORDER BY SUM(i.amount) DESC) adds the rank column."],sol:"SELECT c.name, SUM(i.amount) AS revenue, RANK() OVER (ORDER BY SUM(i.amount) DESC) AS rnk FROM customers c JOIN shipments s ON s.customer_id = c.customer_id JOIN invoices i ON i.shipment_id = s.shipment_id GROUP BY c.name ORDER BY rnk;"},
 {t:"Monthly billing report",lvl:"Hard",c:"CTE",ordered:true,task:"Using a CTE (WITH), show each month (YYYY-MM from `issued_date`), the invoice total, and how much of it is still unpaid. Order by month.",hints:["strftime('%Y-%m', issued_date) gives the month.","Unpaid part: SUM(CASE WHEN paid_date IS NULL THEN amount ELSE 0 END)"],sol:"WITH m AS (SELECT strftime('%Y-%m', issued_date) AS month, amount, paid_date FROM invoices) SELECT month, SUM(amount) AS billed, SUM(CASE WHEN paid_date IS NULL THEN amount ELSE 0 END) AS unpaid FROM m GROUP BY month ORDER BY month;"}
];

/* ---------- Coding practice (FDE-style, logistics flavoured) ---------- */
const PROBLEMS=[
 {id:"dup-shipments",t:"Duplicate shipment IDs",lvl:"Easy",topic:"Hashing",freq:"High",fn:"find_duplicates",
  story:"A customer's Excel export has repeated shipment IDs. Return every ID that appears more than once, sorted A to Z.",
  examples:[["find_duplicates([\"S1\", \"S2\", \"S1\", \"S3\", \"S2\"])","[\"S1\", \"S2\"]"],["find_duplicates([\"A\"])","[]"]],
  constraints:["0 <= len(ids) <= 100,000","Return a sorted list, each ID once"],
  starter:R`def find_duplicates(ids):
    # return a sorted list of IDs that appear more than once
    pass
`,
  tests:[[[["S1","S2","S1","S3","S2"]],["S1","S2"]],[[["A"]],[]],[[[]],[]],[[["X","X","X"]],["X"]],[[["b","a","b","a","c"]],["a","b"]],[[["S9","S10","S9"]],["S9"]]],
  hints:["Count how many times each ID appears.","A dict or collections.Counter counts in one pass.","Keep IDs whose count is greater than 1, then sort them."],
  approaches:[{name:"Brute force",time:"O(n²)",space:"O(n)",code:R`def find_duplicates(ids):
    out = []
    for x in ids:
        if ids.count(x) > 1 and x not in out:
            out.append(x)
    return sorted(out)`},{name:"Hash map (optimal)",time:"O(n log n) for the sort, O(n) to count",space:"O(n)",code:R`from collections import Counter

def find_duplicates(ids):
    counts = Counter(ids)
    return sorted(x for x, n in counts.items() if n > 1)`}]},
 {id:"invoice-pair",t:"Two invoices that match a payment",lvl:"Easy",topic:"Hashing",freq:"High",fn:"pair_for_total",
  story:"A customer paid one lump sum that covers exactly two open invoices. Return the indexes [i, j] (i < j) of the two amounts that add up to the payment, or [] if none do.",
  examples:[["pair_for_total([1200, 450, 800, 350], 800)","[1, 3]"],["pair_for_total([100, 200], 50)","[]"]],
  constraints:["Amounts are whole numbers","At most one valid pair; return the first one found scanning left to right"],
  starter:R`def pair_for_total(amounts, total):
    # return [i, j] with amounts[i] + amounts[j] == total, or []
    pass
`,
  tests:[[[[1200,450,800,350],800],[1,3]],[[[100,200],50],[]],[[[500,500],1000],[0,1]],[[[],10],[]],[[[7,3,9,1],10],[0,1]],[[[40,60,25,75],100],[0,1]]],
  hints:["Checking every pair works, but it is slow for big lists.","For each amount, the partner you need is total - amount.","Remember amounts you have already seen in a dict: value -> index."],
  approaches:[{name:"Check every pair",time:"O(n²)",space:"O(1)",code:R`def pair_for_total(amounts, total):
    for i in range(len(amounts)):
        for j in range(i + 1, len(amounts)):
            if amounts[i] + amounts[j] == total:
                return [i, j]
    return []`},{name:"One pass with a dict (optimal)",time:"O(n)",space:"O(n)",code:R`def pair_for_total(amounts, total):
    seen = {}
    for j, a in enumerate(amounts):
        if total - a in seen:
            return [seen[total - a], j]
        seen.setdefault(a, j)
    return []`}]},
 {id:"group-route",t:"Group shipments by route",lvl:"Easy",topic:"Hashing",freq:"Medium",fn:"group_by_route",
  story:"Group shipment IDs by route for a lane report. Each shipment is (id, origin, destination). Return a dict like {\"MAA-BLR\": [\"S1\", \"S4\"]}, keeping the original order of IDs.",
  examples:[["group_by_route([(\"S1\",\"MAA\",\"BLR\"), (\"S2\",\"BOM\",\"DXB\"), (\"S3\",\"MAA\",\"BLR\")])","{\"MAA-BLR\": [\"S1\", \"S3\"], \"BOM-DXB\": [\"S2\"]}"]],
  constraints:["Route key is ORIGIN-DESTINATION","Keep IDs in input order"],
  starter:R`def group_by_route(shipments):
    # return {"ORIGIN-DEST": [ids...]}
    pass
`,
  tests:[[[[["S1","MAA","BLR"],["S2","BOM","DXB"],["S3","MAA","BLR"]]],{"MAA-BLR":["S1","S3"],"BOM-DXB":["S2"]}],[[[]],{}],[[[["A","X","Y"]]],{"X-Y":["A"]}],[[[["A","X","Y"],["B","Y","X"]]],{"X-Y":["A"],"Y-X":["B"]}]],
  hints:["Build the key with an f-string: f\"{origin}-{dest}\".","Use a dict; if the key is missing, start a new list.","dict.setdefault(key, []).append(id) does both in one line."],
  approaches:[{name:"Dict of lists (optimal)",time:"O(n)",space:"O(n)",code:R`def group_by_route(shipments):
    routes = {}
    for sid, origin, dest in shipments:
        routes.setdefault(f"{origin}-{dest}", []).append(sid)
    return routes`}]},
 {id:"balanced-config",t:"Balanced brackets in a config",lvl:"Easy",topic:"Stack",freq:"High",fn:"is_balanced",
  story:"Before deploying an integration, check that the brackets (), [] and {} in a config string are balanced and correctly nested. Ignore every other character.",
  examples:[["is_balanced(\"{\\\"rates\\\": [1, 2, (3)]}\")","True"],["is_balanced(\"([)]\")","False"]],
  constraints:["Only (), [] and {} count","An empty string is balanced"],
  starter:R`def is_balanced(text):
    # return True if (), [] and {} are balanced and nested correctly
    pass
`,
  tests:[[["{\"rates\": [1, 2, (3)]}"],true],[["([)]"],false],[[""],true],[["((("],false],[["no brackets"],true],[["}{"],false],[["{[()()]}"],true]],
  hints:["The most recent open bracket must close first - that is a stack.","Push open brackets; on a close bracket, the top of the stack must be its partner.","At the end the stack must be empty."],
  approaches:[{name:"Stack (optimal)",time:"O(n)",space:"O(n)",code:R`def is_balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack`}]},
 {id:"first-late",t:"First day the SLA was missed",lvl:"Easy",topic:"Binary search",freq:"Medium",fn:"first_late_day",
  story:"A tracking log is a list of booleans: False while a shipment is on time, True from the day it became late (it never goes back to on time). Return the index of the first True, or -1. Logs can be huge, so aim for O(log n).",
  examples:[["first_late_day([False, False, True, True])","2"],["first_late_day([False, False])","-1"]],
  constraints:["The list is sorted: all False values come before all True values"],
  starter:R`def first_late_day(log):
    # return the index of the first True, or -1
    pass
`,
  tests:[[[[false,false,true,true]],2],[[[false,false]],-1],[[[]],-1],[[[true]],0],[[[false,true]],1],[[[false,false,false,false,false,true]],5]],
  hints:["A loop works but is O(n). The list is sorted - think binary search.","Look at the middle: if it is True, the answer is there or to the left.","Keep lo and hi; move hi = mid when True, lo = mid + 1 when False."],
  approaches:[{name:"Linear scan",time:"O(n)",space:"O(1)",code:R`def first_late_day(log):
    for i, late in enumerate(log):
        if late:
            return i
    return -1`},{name:"Binary search (optimal)",time:"O(log n)",space:"O(1)",code:R`def first_late_day(log):
    lo, hi = 0, len(log)
    while lo < hi:
        mid = (lo + hi) // 2
        if log[mid]:
            hi = mid
        else:
            lo = mid + 1
    return lo if lo < len(log) else -1`}]},
 {id:"top-customers",t:"Top K customers by revenue",lvl:"Medium",topic:"Sorting / Heap",freq:"High",fn:"top_customers",
  story:"From a list of orders (customer, amount), return the names of the k customers with the highest total revenue. Break ties by name A to Z.",
  examples:[["top_customers([(\"Ravi\", 500), (\"Nova\", 900), (\"Ravi\", 600)], 1)","[\"Ravi\"]"]],
  constraints:["1 <= k","If k is larger than the number of customers, return them all"],
  starter:R`def top_customers(orders, k):
    # return the k best customers by total amount
    pass
`,
  tests:[[[[["Ravi",500],["Nova",900],["Ravi",600]],1],["Ravi"]],[[[["A",10],["B",10],["C",5]],2],["A","B"]],[[[["A",1]],3],["A"]],[[[],2],[]],[[[["Gulf",300],["Bharat",900],["Kaveri",300],["Gulf",50]],2],["Bharat","Gulf"]]],
  hints:["First total the amounts per customer in a dict.","Sort by (-total, name) so the biggest comes first and ties go A to Z.","Take the first k names. heapq.nsmallest(k, ...) with the same key avoids a full sort."],
  approaches:[{name:"Total, then sort",time:"O(n + m log m)",space:"O(m)",code:R`def top_customers(orders, k):
    totals = {}
    for name, amount in orders:
        totals[name] = totals.get(name, 0) + amount
    ranked = sorted(totals, key=lambda n: (-totals[n], n))
    return ranked[:k]`},{name:"Total, then heap (optimal for small k)",time:"O(n + m log k)",space:"O(m)",code:R`import heapq

def top_customers(orders, k):
    totals = {}
    for name, amount in orders:
        totals[name] = totals.get(name, 0) + amount
    return heapq.nsmallest(k, totals, key=lambda n: (-totals[n], n))`}]},
 {id:"busy-window",t:"Busiest k-day window",lvl:"Medium",topic:"Sliding window",freq:"Medium",fn:"max_in_window",
  story:"days is a sorted list of the day numbers when shipments left the warehouse (repeats allowed). Find the most shipments in any window of k consecutive days (a window starting on day d covers d to d + k - 1).",
  examples:[["max_in_window([1, 2, 2, 5, 9, 10], 3)","3"],["max_in_window([], 7)","0"]],
  constraints:["days is sorted ascending","1 <= k"],
  starter:R`def max_in_window(days, k):
    # return the largest count of shipments inside any k-day window
    pass
`,
  tests:[[[[1,2,2,5,9,10],3],3],[[[],7],0],[[[4],1],1],[[[1,1,1,1],1],4],[[[1,3,5,7],2],1],[[[1,2,3,10,11,12,13],4],4]],
  hints:["Try every start index first, then make it faster.","Use two pointers: right moves forward one shipment at a time.","While days[right] - days[left] >= k, move left forward. The window size is right - left + 1."],
  approaches:[{name:"Check every start",time:"O(n²)",space:"O(1)",code:R`def max_in_window(days, k):
    best = 0
    for i in range(len(days)):
        count = 0
        for j in range(i, len(days)):
            if days[j] - days[i] < k:
                count += 1
        best = max(best, count)
    return best`},{name:"Sliding window (optimal)",time:"O(n)",space:"O(1)",code:R`def max_in_window(days, k):
    best, left = 0, 0
    for right in range(len(days)):
        while days[right] - days[left] >= k:
            left += 1
        best = max(best, right - left + 1)
    return best`}]},
 {id:"merge-windows",t:"Merge delivery windows",lvl:"Medium",topic:"Intervals",freq:"High",fn:"merge_windows",
  story:"A warehouse gets delivery time windows [start, end] (hours) from many carriers. Merge the ones that overlap or touch, and return them sorted by start.",
  examples:[["merge_windows([[9, 11], [10, 12], [14, 15]])","[[9, 12], [14, 15]]"]],
  constraints:["start <= end","Windows that touch (end == next start) are merged"],
  starter:R`def merge_windows(windows):
    # return merged windows, sorted by start
    pass
`,
  tests:[[[[[9,11],[10,12],[14,15]]],[[9,12],[14,15]]],[[[]],[]],[[[[5,6]]],[[5,6]]],[[[[1,3],[3,4]]],[[1,4]]],[[[[8,10],[1,2],[2,5]]],[[1,5],[8,10]]],[[[[1,10],[2,3],[4,5]]],[[1,10]]]],
  hints:["Sort the windows by start time first.","Walk through them, keeping the last merged window.","If the next start <= last end, extend the end with max(); otherwise start a new window."],
  approaches:[{name:"Sort, then sweep (optimal)",time:"O(n log n)",space:"O(n)",code:R`def merge_windows(windows):
    merged = []
    for start, end in sorted(windows):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`}]},
 {id:"min-hops",t:"Fewest hops between hubs",lvl:"Medium",topic:"Graph BFS",freq:"Medium",fn:"min_hops",
  story:"Routes are two-way links between hubs, like (\"MAA\", \"BLR\"). Return the fewest hops from start to end, 0 if they are the same hub, or -1 if you cannot get there.",
  examples:[["min_hops([(\"MAA\",\"BLR\"), (\"BLR\",\"BOM\"), (\"BOM\",\"DXB\")], \"MAA\", \"DXB\")","3"]],
  constraints:["Routes work in both directions","Hubs are text codes"],
  starter:R`def min_hops(routes, start, end):
    # return the fewest hops, or -1
    pass
`,
  tests:[[[[["MAA","BLR"],["BLR","BOM"],["BOM","DXB"]],"MAA","DXB"],3],[[[["A","B"]],"A","A"],0],[[[["A","B"]],"A","C"],-1],[[[["A","B"],["B","C"],["A","C"]],"A","C"],1],[[[["DXB","BOM"],["BOM","MAA"]],"MAA","DXB"],2]],
  hints:["Build an adjacency list: hub -> list of neighbours, both directions.","Breadth-first search finds the shortest path in an unweighted graph.","Use collections.deque with (hub, hops) and a visited set."],
  approaches:[{name:"Breadth-first search (optimal)",time:"O(V + E)",space:"O(V + E)",code:R`from collections import deque

def min_hops(routes, start, end):
    graph = {}
    for a, b in routes:
        graph.setdefault(a, []).append(b)
        graph.setdefault(b, []).append(a)
    queue, seen = deque([(start, 0)]), {start}
    while queue:
        hub, hops = queue.popleft()
        if hub == end:
            return hops
        for nxt in graph.get(hub, []):
            if nxt not in seen:
                seen.add(nxt)
                queue.append((nxt, hops + 1))
    return -1`}]}
];
/* ---------- Research papers (alphaXiv-style reading list) ---------- */
const PAPERS=[
 {id:"1706.03762",t:"Attention Is All You Need",a:"Vaswani et al.",y:2017,m:7,topic:"LLMs",sum:"Introduced the Transformer: a model built only from attention, which lets every word look at every other word at once.",why:"Every LLM you deploy is a Transformer. Knowing attention explains context windows, token costs and why long prompts get slow."},
 {id:"2001.08361",t:"Scaling Laws for Neural Language Models",a:"Kaplan et al.",y:2020,m:7,topic:"LLMs",sum:"Showed that model quality improves predictably as you add parameters, data and compute.",why:"Helps you explain to customers why bigger models cost more and when a smaller model is good enough."},
 {id:"2203.02155",t:"Training Language Models to Follow Instructions with Human Feedback",a:"Ouyang et al.",y:2022,m:7,topic:"LLMs",sum:"InstructGPT: fine-tuning with human feedback (RLHF) makes models follow instructions far better than size alone.",why:"Explains why chat models behave like assistants, and what 'alignment' means in practice."},
 {id:"2201.11903",t:"Chain-of-Thought Prompting Elicits Reasoning",a:"Wei et al.",y:2022,m:7,topic:"LLMs",sum:"Asking a model to show its reasoning step by step greatly improves maths and logic answers.",why:"A core prompt-engineering pattern you will use in customer workflows that need reasoning."},
 {id:"2106.09685",t:"LoRA: Low-Rank Adaptation of Large Language Models",a:"Hu et al.",y:2021,m:7,topic:"LLMs",sum:"Fine-tunes a big model by training tiny add-on matrices instead of all its weights.",why:"The cheap, practical way to fine-tune for a customer's domain when prompting is not enough."},
 {id:"1908.10084",t:"Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks",a:"Reimers & Gurevych",y:2019,m:8,topic:"RAG",sum:"Turns sentences into vectors so similar meanings sit close together, making semantic search fast.",why:"The idea behind every embedding model in a RAG pipeline."},
 {id:"2004.04906",t:"Dense Passage Retrieval for Open-Domain Question Answering",a:"Karpukhin et al.",y:2020,m:8,topic:"RAG",sum:"Showed that learned dense vectors can beat keyword search for finding the right passage.",why:"Explains why vector search finds answers that keyword search misses - and when hybrid search wins."},
 {id:"2005.11401",t:"Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",a:"Lewis et al.",y:2020,m:8,topic:"RAG",sum:"The original RAG paper: fetch relevant documents first, then let the model write the answer from them.",why:"RAG is the most common pattern you will build for customers with private documents."},
 {id:"2307.03172",t:"Lost in the Middle: How Language Models Use Long Contexts",a:"Liu et al.",y:2023,m:8,topic:"RAG",sum:"Models use information at the start and end of a long prompt best, and often miss what is in the middle.",why:"Changes how you order retrieved chunks and why fewer, better chunks beat stuffing the context."},
 {id:"2310.11511",t:"Self-RAG: Learning to Retrieve, Generate, and Critique",a:"Asai et al.",y:2023,m:8,topic:"RAG",sum:"A model that decides when to retrieve and checks its own answers against the sources.",why:"Shows how to make RAG more reliable instead of always retrieving blindly."},
 {id:"2210.03629",t:"ReAct: Synergizing Reasoning and Acting in Language Models",a:"Yao et al.",y:2022,m:9,topic:"Agents",sum:"Interleaves thinking steps with tool actions, so the model can look things up and adjust its plan.",why:"The loop inside most AI agents you will deploy: think, act, observe, repeat."},
 {id:"2302.04761",t:"Toolformer: Language Models Can Teach Themselves to Use Tools",a:"Schick et al.",y:2023,m:9,topic:"Agents",sum:"A model learns when to call APIs like a calculator or search engine, and how to use the results.",why:"The roots of function calling, which connects LLMs to customer systems like ERPs and TMSs."},
 {id:"2303.11366",t:"Reflexion: Language Agents with Verbal Reinforcement Learning",a:"Shinn et al.",y:2023,m:9,topic:"Agents",sum:"Agents write short reflections on their mistakes and use them to do better on the next try.",why:"A simple pattern for self-correcting agents in multi-step business workflows."},
 {id:"2308.08155",t:"AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation",a:"Wu et al.",y:2023,m:10,topic:"Agents",sum:"A framework where several specialised agents talk to each other to finish a task.",why:"Background for multi-agent designs, and for knowing when one agent is simpler and better."},
 {id:"2306.05685",t:"Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",a:"Zheng et al.",y:2023,m:11,topic:"Evaluation & Safety",sum:"Strong LLMs can grade other models' answers and mostly agree with human judges, with known biases.",why:"How you will evaluate an AI system for a customer at scale - and the pitfalls to watch for."},
 {id:"2212.08073",t:"Constitutional AI: Harmlessness from AI Feedback",a:"Bai et al.",y:2022,m:11,topic:"Evaluation & Safety",sum:"Trains a model to follow a written set of principles, using AI feedback instead of only human labels.",why:"Explains how guardrails and model behaviour policies are built into assistants."},
 {id:"2302.12173",t:"Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection",a:"Greshake et al.",y:2023,m:13,topic:"Security",sum:"Hidden instructions inside web pages, emails or documents can hijack an LLM app that reads them.",why:"The number one security risk when your agent reads customer data - you must design against it."}
];
return {SQLDB,SQLTABLES,SQLEX,PROBLEMS,PAPERS};})();
