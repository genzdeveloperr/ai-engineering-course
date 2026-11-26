// Phase 06 · Production
LESSON('fastapi',{m:12,lv:'Intermediate',
n:{client:['Client','browser, app','panel2'],api:['FastAPI','async','sky'],pyd:['Pydantic','request model','lav'],llm:['LLM','provider','butter'],sse:['SSE stream','tokens','sage'],test:['Pytest','tests','peach']},
s:[
['Notebook','p','Notebooks don\'t ship','<p>A working notebook isn\'t a product.</p><p>Users need an API with validation, errors, streaming and tests.</p>','k:Production means predictable behaviour under bad input.',{a:'client api',f:'client>api'}],
['Typed','t','Typed endpoints','<p>FastAPI uses Pydantic models to validate requests and generates OpenAPI docs automatically.</p>','g:Bad requests fail with a clear 422 before touching the LLM.',{a:'pyd',f:'pyd>api',code:'@app.post("/v1/ask")\nasync def ask(q: Question) -> Answer:\n    ...'}],
['Async','t','Async calls','<p>LLM calls spend most of their time waiting on the network.</p><p>Async endpoints let one worker serve many requests while waiting.</p>','g:Set timeouts on every provider call.',{a:'llm',f:'api>llm llm=api',p:{api:'await client.chat(…)'}}],
['Stream','t','Stream the tokens','<p>Server-sent events push tokens as they arrive, so users see output almost at once instead of waiting for the whole answer.</p>','k:Streaming cuts perceived latency, not total time.',{a:'sse',f:'api>sse sse=client'}],
['Test','r','Version and test','<p>Prefix routes with <code>/v1</code>, mock the LLM in Pytest, and test schemas, errors and timeouts.</p>','g:Mock the provider so tests are fast and free.',{a:'test',f:'test>api'}]
]});

LESSON('docker-cicd',{m:12,lv:'Intermediate',
n:{code:['Code','git push','panel2'],gh:['Actions','CI','sky'],img:['Image','app + deps','butter'],reg:['Registry','ECR','lav'],comp:['Compose','local stack','peach'],prod:['Production','ECS','sage']},
s:[
['My machine','p','"Works on my machine"','<p>Python versions, system libraries and environment variables differ between laptops and servers.</p><p>Containers package them together.</p>','k:Same image in dev, CI and production.',{a:'code'}],
['Dockerfile','t','The Dockerfile','<p>A Dockerfile builds an image: base Python, dependencies, your code and the start command.</p>','g:Copy requirements first so the dependency layer caches.',{a:'img',f:'code>img',code:'FROM python:3.12-slim\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . /app\nCMD ["uvicorn", "app:app", "--host", "0.0.0.0"]'}],
['Compose','t','Compose locally','<p>Docker Compose runs the API, vector database and Redis together with one command.</p>','g:Use the same service names locally and in production config.',{a:'comp',f:'img>comp',p:{comp:'api + qdrant + redis'}}],
['CI','t','The CI pipeline','<p>On every push, GitHub Actions runs tests and evals, builds the image and pushes it to a registry.</p>','k:Put evals in CI so prompt changes can\'t silently degrade quality.',{a:'gh reg',f:'code>gh gh>img img>reg',p:{gh:'tests + evals pass'}}],
['Deploy','r','Deploy and roll back','<p>The new image rolls out to production. If health checks fail, it rolls back automatically.</p>','g:Tag images with the git commit, never just "latest".',{a:'prod',f:'reg>prod'}]
]});

LESSON('aws',{m:14,lv:'Intermediate',
n:{user:['Users','internet','panel2'],alb:['Load bal.','public subnet','butter'],vpc:['VPC','private subnet','lav'],ecs:['ECS Fargate','containers','sky'],rds:['RDS','Postgres','peach'],br:['Bedrock','models','sage']},
s:[
['Where?','p','Where does it run?','<p>Your container needs compute, networking, a database and permissions, without managing servers.</p>','k:Managed services let a small team run production.',{a:'user'}],
['IAM','t','IAM first','<p>IAM roles give each service only the permissions it needs.</p><p>No access keys in code.</p>','k:Least privilege is the foundation of cloud security.',{a:'ecs',p:{ecs:'role: S3 read, Bedrock'}}],
['VPC','t','The VPC','<p>A VPC isolates your network. Public subnets hold the load balancer; private subnets hold the app and database.</p>','g:Nothing in a private subnet gets a public IP.',{a:'alb vpc',f:'user>alb alb>ecs'}],
['Fargate+RDS','t','Fargate and RDS','<p>ECS Fargate runs containers with no servers to manage. RDS runs managed Postgres with backups.</p>','g:pgvector turns that Postgres into a vector store too.',{a:'rds',f:'ecs>rds rds=ecs'}],
['Bedrock','r','Bedrock','<p>Bedrock serves Claude, Llama and other models inside your AWS account, with VPC endpoints and guardrails.</p>','g:Lambda suits short, spiky jobs; Fargate suits steady APIs.',{a:'br',f:'ecs>br br=ecs'}]
]});

LESSON('gateways',{m:10,lv:'Intermediate',
n:{app:['App','one API','sky'],gw:['LiteLLM','gateway','lav'],oa:['OpenAI','provider','butter'],an:['Anthropic','provider','peach'],local:['vLLM','self-hosted','sage'],log:['Usage log','cost, keys','slate']},
s:[
['Sprawl','p','Provider sprawl','<p>Each provider has its own SDK, rate limits and outages.</p><p>Hard-coding one creates a single point of failure.</p>','k:Put one layer between your apps and every model.',{a:'app oa',f:'app>oa'}],
['One API','t','One interface','<p>A gateway such as LiteLLM exposes one OpenAI-style API in front of over 100 providers.</p>','g:Apps change models by changing a name, not code.',{a:'gw an local',f:'app>gw gw>oa'}],
['Retries','t','Rate limits and retries','<p>The gateway queues requests, retries with backoff, and spreads load across keys and regions.</p>','g:Respect the provider\'s Retry-After header.',{f:'gw>oa',p:{gw:'429 → retry in 2s'}}],
['Fallback','t','Fallbacks','<p>If the main model fails or times out, the gateway falls back to another provider or a self-hosted model.</p>','g:Test fallbacks with evals; models answer differently.',{f:'gw>an gw>local',p:{an:'fallback'}}],
['Spend','r','Track the spend','<p>Every call is logged with team, key, tokens and cost, with budgets per team.</p>','k:Keep provider keys in the gateway; apps never see them.',{a:'log',f:'gw>log'}]
]});
