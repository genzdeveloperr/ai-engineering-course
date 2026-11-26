// Phase 09 · Capstones
LESSON('cap-assistant',{m:20,lv:'Advanced',
n:{user:['Employee','SSO login','panel2'],gw:['API + auth','FastAPI, RBAC','sky'],rag:['Hybrid RAG','Qdrant + BM25','butter'],sql:['Text-to-SQL','read-only','peach'],guard:['Guardrails','NeMo, Presidio','sage'],llm:['LLM','Bedrock','lav']},
s:[
['Brief','t','The brief','<p>Build an assistant that answers from company documents and the SQL database, showing each employee only what they may see.</p>','k:Phases used: 1, 3, 6, 7 and 8.',{a:'user gw',f:'user>gw',p:{gw:'JWT: finance'}}],
['Retrieve','t','Retrieve safely','<p>Hybrid search with access filters returns only chunks the user is allowed to see.</p>','g:Test with two users who should see different answers.',{a:'rag',f:'gw>rag rag=gw'}],
['Query','t','Query the data','<p>Number questions go to a guarded text-to-SQL tool with row-level filters.</p>','g:Log every generated query for audit.',{a:'sql',f:'gw>sql sql=gw'}],
['Guard','t','Guard in and out','<p>Presidio masks personal data, and NeMo rails check both the question and the answer.</p>','g:Red-team it with injection attempts before the demo.',{a:'guard llm',f:'gw>guard guard>llm llm=gw'}],
['Ship','r','Ship it','<p>Dockerise, deploy to AWS with CI/CD, add evals and tracing, and write the SOW and ROI deck.</p>','k:Deliverables: deployed app, eval report, SOW, ROI deck.',{f:'user>gw'}]
]});

LESSON('cap-auditor',{m:20,lv:'Advanced',
n:{jira:['Jira','tickets','peach'],mcp:['Jira MCP','custom server','lav'],sup:['Supervisor','LangGraph','sky'],aud:['Auditors','policy checks','butter'],human:['Approver','HITL','panel2'],dash:['Dashboard','cost, traces','sage']},
s:[
['Brief','t','The brief','<p>Audit change tickets against compliance policy, flag violations and file follow-ups, with a human approving every write.</p>','k:Phases used: 4, 6, 7 and 8.',{a:'jira mcp',f:'jira>mcp'}],
['Graph','t','The supervisor graph','<p>A LangGraph supervisor assigns tickets to auditor agents, each checking one policy area.</p>','g:One policy per auditor keeps prompts short and testable.',{a:'sup aud',f:'mcp>sup sup>aud aud=sup'}],
['Approve','t','The human gate','<p>Every proposed action pauses for approval before anything is written back to Jira.</p>','g:Show the evidence next to each finding.',{a:'human',f:'sup>human human=sup',p:{human:'approve 3 of 4'}}],
['Write back','t','Write back','<p>Approved findings become Jira comments and new tickets through the MCP server.</p>','g:Make writes idempotent so retries don\'t duplicate tickets.',{f:'sup>mcp mcp>jira'}],
['Measure','r','Measure it','<p>A dashboard shows token cost, traces and decisions per ticket, forming the audit trail.</p>','k:Deliverables: working system, cost dashboard, handoff runbook.',{a:'dash',f:'sup>dash'}]
]});

LESSON('cap-slm',{m:20,lv:'Advanced',
n:{data:['Notes','de-identified','butter'],syn:['Synthetic','teacher model','peach'],ft:['QLoRA','8B base','lav'],q:['Quantize','AWQ','rose'],vllm:['vLLM','serve','sky'],eval:['Eval','vs frontier','sage']},
s:[
['Brief','t','The brief','<p>Turn clinical notes into structured summaries with a small model you host, and prove it against a frontier API.</p>','k:Phases used: 2, 5 and 7.',{a:'data'}],
['Data','t','Build the data','<p>Mask patient data, expand thin categories with a teacher model, and filter the results with a judge.</p>','g:Keep a clinician-reviewed test set separate from training data.',{a:'syn',f:'data>syn'}],
['Train','t','Fine-tune','<p>Train QLoRA adapters on an 8B open model, then merge them.</p>','g:Track loss on a validation set to catch overfitting.',{a:'ft',f:'syn>ft'}],
['Serve','t','Compress and serve','<p>Quantize with AWQ and serve on vLLM behind an OpenAI-compatible API.</p>','g:Re-run evals after quantizing.',{a:'q vllm',f:'ft>q q>vllm'}],
['Compare','r','Compare honestly','<p>Score both models on the same test set for quality, latency and cost per 1,000 summaries.</p>','k:Deliverables: model card, eval report, cost comparison.',{a:'eval',f:'vllm>eval'}]
]});

LESSON('cap-graph',{m:20,lv:'Advanced',
n:{docs:['Corpus','PDFs, scans','butter'],parse:['Parser','ColPali + OCR','peach'],ext:['Extractor','entities','lav'],kg:['Neo4j','graph','sky'],agent:['Agent','multi-hop','rose'],user:['Analyst','asks','panel2']},
s:[
['Brief','t','The brief','<p>Build a portal that answers questions spanning many documents, such as how cases, people and rulings connect.</p>','k:Phases used: 3 and 4.',{a:'docs user'}],
['Parse','t','Parse everything','<p>Clean text goes to extraction; scans and tables go through visual retrieval.</p>','g:Keep page numbers with every extracted fact.',{a:'parse',f:'docs>parse'}],
['Graph','t','Build the graph','<p>Extract entities and relations into Neo4j, and summarise communities.</p>','g:Deduplicate entities ("Acme Ltd" vs "ACME").',{a:'ext kg',f:'parse>ext ext>kg'}],
['Agent','t','The multi-hop agent','<p>A LangGraph agent plans graph queries and vector lookups step by step.</p>','g:Cap hops to keep latency predictable.',{a:'agent',f:'user>agent agent>kg kg=agent'}],
['Show path','r','Show the path','<p>Each answer displays the graph path and source pages behind every claim.</p>','k:Deliverables: portal, graph schema, eval report.',{f:'agent=user'}]
]});
