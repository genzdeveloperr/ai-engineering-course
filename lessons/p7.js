// Phase 07 · Evals and Security
LESSON('evals',{m:14,lv:'Intermediate',
n:{set:['Test set','golden Qs','butter'],app:['Your app','prompt + model','sky'],judge:['LLM judge','rubric','lav'],metric:['Metrics','DeepEval','peach'],ci:['CI gate','pass / fail','sage'],human:['Human','spot check','panel2']},
s:[
['Vibes','p','Vibes don\'t scale','<p>Changing a prompt to fix one case can break ten others.</p><p>Without evals you find out when users complain.</p>','k:Evals are the unit tests of AI systems.',{a:'app'}],
['Golden set','t','Build a golden set','<p>Collect 50 to 500 real inputs with expected outputs or grading notes, including the edge cases.</p>','g:Add every production failure to the set.',{a:'set',f:'set>app'}],
['Judge','t','LLM as judge','<p>A strong model grades outputs against a rubric. DeepEval, RAGAS and Inspect AI provide ready metrics and runners.</p>','g:Code checks (valid JSON, contains X) are cheaper; use them first.',{a:'judge metric',f:'app>judge judge>metric',b:{t:'Eval run, illustrative',r:[['Correctness',86,'0.86'],['Faithfulness',91,'0.91'],['Format',99,'0.99']]}}],
['Calibrate','t','Calibrate the judge','<p>Compare judge scores with human labels on a sample, and fix the rubric where they disagree.</p>','g:Pairwise comparisons are more reliable than 1–10 scores.',{a:'human',f:'human>judge'}],
['Gate','r','Gate deploys on evals','<p>Run evals in CI. A drop below the threshold blocks the merge.</p>','k:No green evals, no deploy.',{a:'ci',f:'metric>ci',p:{ci:'faithfulness < 0.85 ✗'}}]
]});

LESSON('observability',{m:12,lv:'Intermediate',
n:{req:['Request','user','panel2'],app:['Agent','steps','sky'],trace:['Trace','spans','lav'],lf:['Langfuse','dashboard','butter'],cost:['Cost','tokens','peach'],alert:['Alerts','latency, errors','rose']},
s:[
['Black box','p','A black box in production','<p>An agent made 14 calls and gave a wrong answer.</p><p>Without traces, you can\'t tell which step failed.</p>','k:You can\'t fix what you can\'t see.',{a:'req app',f:'req>app'}],
['Trace','t','Trace every step','<p>Each LLM call, retrieval and tool call becomes a span with inputs, outputs, latency and tokens.</p>','g:OpenTelemetry keeps traces portable between tools.',{a:'trace',f:'app>trace',p:{trace:'14 spans, 3.2 s'}}],
['Dashboard','t','Dashboards','<p>LangSmith, Langfuse and Logfire show traces, let you replay them, and attach user feedback.</p>','g:Thumbs up and down from users are cheap labels.',{a:'lf',f:'trace>lf'}],
['Cost','t','Cost and latency','<p>Track tokens and cost per user, feature and model, plus p50 and p95 latency.</p>','g:p95 shows what your slowest users feel.',{a:'cost',f:'lf>cost',b:{t:'Cost by feature, illustrative',r:[['Chat',54,'54%'],['Search',31,'31%'],['Summaries',15,'15%']]}}],
['Alert','r','Alert, then learn','<p>Alert on error spikes, slow p95 and cost jumps, and turn bad traces into new eval cases.</p>','k:Every production failure should become a test.',{a:'alert',f:'lf>alert'}]
]});

LESSON('guardrails',{m:12,lv:'Intermediate',
n:{user:['User input','untrusted','panel2'],inG:['Input rail','injection check','lav'],llm:['LLM','responds','sky'],outG:['Output rail','policy check','sage'],nemo:['NeMo','Colang flows','butter'],br:['Bedrock','guardrails','peach']},
s:[
['Persuadable','p','Models can be talked into anything','<p>Jailbreaks and injections push models off-policy. Models also hallucinate and wander off-topic.</p>','k:Check what goes in and what comes out.',{a:'user llm',f:'user>llm'}],
['Input','t','Input rails','<p>Classify incoming text for injection, jailbreaks and off-topic requests before it reaches the model.</p>','g:Small classifier models keep this fast and cheap.',{a:'inG',f:'user>inG inG>llm',p:{inG:'jailbreak: blocked'}}],
['Output','t','Output rails','<p>Check responses for policy violations, leaked secrets and unsupported claims before the user sees them.</p>','g:Grounding checks compare the answer with retrieved sources.',{a:'outG',f:'llm>outG outG=user'}],
['NeMo','t','NeMo Guardrails','<p>Define allowed flows and topics in Colang, and the framework enforces them around any model.</p>','g:Keep rails in version control and test them like code.',{a:'nemo',f:'nemo>inG nemo>outG'}],
['Bedrock','r','Bedrock Guardrails','<p>Managed filters for harmful content, denied topics, PII and grounding, attached to any Bedrock call.</p>','k:Guardrails reduce risk; they don\'t replace least-privilege design.',{a:'br',f:'br>outG'}]
]});

LESSON('pii',{m:10,lv:'Intermediate',
n:{text:['Input','raw text','panel2'],an:['Analyzer','find PII','lav'],anon:['Anonymizer','mask','sage'],llm:['LLM','sees masked','sky'],vault:['Mapping','secure store','rose'],out:['Response','restored','butter']},
s:[
['Leaks','p','Personal data leaks','<p>Names, phone numbers and IDs sent to a provider may be logged, cached or repeated in outputs.</p><p>In healthcare and finance, that is a compliance failure.</p>','k:Mask before the model, and before the logs.',{a:'text llm',f:'text>llm',p:{text:'Rahul, +91 98…'}}],
['Detect','t','Detect PII','<p>Presidio\'s analyzer finds PII using patterns, checksums and NER models, each with a confidence score.</p>','g:Add custom recognisers for IDs such as Aadhaar or MRN numbers.',{a:'an',f:'text>an',p:{an:'PERSON, PHONE'}}],
['Mask','t','Mask it','<p>The anonymizer replaces entities with placeholders such as <code>&lt;PERSON_1&gt;</code>, or with realistic fake values.</p>','g:Consistent placeholders keep the text readable for the model.',{a:'anon',f:'an>anon anon>llm',p:{llm:'<PERSON_1> called…'}}],
['Mapping','t','Keep the mapping safe','<p>Store the placeholder-to-value map in a secure store, never in prompts or logs.</p>','g:Expire mappings when the session ends.',{a:'vault',f:'anon>vault'}],
['Restore','r','Restore only if allowed','<p>After the model answers, swap the placeholders back only for users allowed to see them.</p>','k:The model never needs the real values to do its job.',{a:'out',f:'llm>out vault>out'}]
]});

LESSON('iam',{m:12,lv:'Advanced',
n:{user:['User','signs in','panel2'],idp:['IdP','Okta, Entra ID','lav'],tok:['JWT','claims','butter'],api:['API','verifies','sky'],rbac:['RBAC','roles','peach'],data:['Data','row filter','sage']},
s:[
['Who?','p','Who is asking?','<p>An AI app with company data must know who the user is and what they may see, on every request.</p>','k:Identity first, then everything else.',{a:'user api'}],
['SSO','t','Single sign-on','<p>OAuth 2.0 with OpenID Connect, or SAML in older enterprises, lets users sign in with the company identity provider.</p>','g:Never build your own password system for enterprise apps.',{a:'idp',f:'user>idp idp=user'}],
['JWT','t','Tokens with claims','<p>The app receives a signed JWT holding the user\'s ID, roles and expiry, and verifies it on every call.</p>','g:Check the signature, issuer, audience and expiry.',{a:'tok',f:'idp>tok tok>api',code:'{"sub": "u17",\n "roles": ["finance"],\n "exp": 1767225600}'}],
['RBAC','t','Role-based access','<p>RBAC maps roles to permissions: which tools, documents and actions each role can use.</p>','g:Filter the tool list by role before the model sees it.',{a:'rbac',f:'api>rbac',p:{rbac:'finance: read invoices'}}],
['Rows','r','Data-level control','<p>Filter rows and documents by the user\'s attributes, such as region, team or clients, before anything reaches the model.</p>','k:The model must only see data the user could see anyway.',{a:'data',f:'rbac>data data=api'}]
]});
