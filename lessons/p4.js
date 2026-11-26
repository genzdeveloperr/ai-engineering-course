// Phase 04 · Agents
LESSON('agent-patterns',{m:12,lv:'Intermediate',
n:{goal:['Goal','user task','panel2'],llm:['LLM','thinks','sky'],tools:['Tools','search, code','peach'],plan:['Planner','step list','lav'],critic:['Critic','reviews','rose'],route:['Router','picks a path','butter']},
s:[
['One call','p','One call isn\'t enough','<p>"Compare three vendors and write a recommendation" needs research, several steps and checking.</p><p>A single prompt can\'t do that reliably.</p>','k:An agent is an LLM in a loop with tools.',{a:'goal llm',f:'goal>llm'}],
['ReAct','t','The ReAct loop','<p>Think, act with a tool, observe the result, and repeat until done.</p>','k:ReAct is the default loop behind most agents.',{a:'tools',f:'llm>tools tools=llm',p:{llm:'Thought: search pricing'}}],
['Plan','t','Plan, then execute','<p>A planner writes the whole step list first, and an executor works through it.</p><p>Fewer surprises on long tasks.</p>','g:Let the planner revise the plan when a step fails.',{a:'plan',f:'goal>plan plan>llm',p:{plan:'research, compare, write'}}],
['Reflect','t','Reflection','<p>A critic checks the draft against the goal and sends it back with notes.</p><p>Quality goes up, and so does cost.</p>','g:Give the critic a checklist, not just "review this".',{a:'critic',f:'llm>critic critic~llm',p:{critic:'missing pricing for B'}}],
['Route','r','Routing','<p>A router classifies each request and sends it to the right prompt, model or sub-agent.</p>','k:Start with the simplest pattern that works; add loops only when evals demand it.',{a:'route',f:'goal>route route>llm'}]
]});

LESSON('langgraph',{m:14,lv:'Intermediate',
n:{st:['State','typed dict','lav'],res:['Research','node','sky'],wr:['Write','node','butter'],cond:['Edge','condition','peach'],ck:['Checkpoint','saves state','sage'],end:['END','done','slate']},
s:[
['Structure','p','Loops need structure','<p>Agents loop, branch and pause.</p><p>Plain chains can\'t express "retry until good" cleanly.</p>','k:LangGraph models an agent as a state machine.',{a:'st'}],
['State','t','State flows through the graph','<p>A typed state object moves from node to node. Each node reads it and returns updates.</p>','g:Keep state small; store big blobs elsewhere and keep references.',{a:'res',f:'st>res',code:'class State(TypedDict):\n    question: str\n    notes: list[str]\n    draft: str'}],
['Nodes','t','Nodes and edges','<p>Nodes are plain functions, and edges connect them.</p><p>A conditional edge picks the next node from the state.</p>','g:Conditional edges are where your business rules live.',{a:'wr cond',f:'res>wr wr>cond',p:{cond:'good enough?'}}],
['Cycles','t','Cycles make loops','<p>A conditional edge can point back, so "write, check, rewrite" is just a cycle in the graph.</p>','k:Always cap the number of loops.',{a:'end',f:'cond~res cond>end',p:{cond:'no → research again'}}],
['Checkpoint','r','Checkpoints and memory','<p>A checkpointer saves state after each step. That gives memory across turns, time travel and resume after failures.</p>','g:Subgraphs let a whole graph act as one node in another.',{a:'ck',f:'st>ck',p:{ck:'thread_id: 42'}}]
]});

LESSON('multi-agent',{m:12,lv:'Intermediate',
n:{user:['User','task','panel2'],sup:['Supervisor','delegates','lav'],res:['Researcher','search tools','sky'],cod:['Coder','runs code','butter'],rev:['Reviewer','checks','rose'],out:['Report','final','sage']},
s:[
['Too many tools','p','One agent, too many tools','<p>Give one agent 30 tools and long instructions and it starts picking the wrong ones.</p><p>Splitting by role keeps each prompt focused.</p>','k:Specialists beat a generalist with a giant prompt.',{a:'user sup',f:'user>sup'}],
['Supervisor','t','The supervisor','<p>A supervisor reads the task, hands sub-tasks to specialists, then decides what happens next.</p>','g:Give the supervisor a short description of each worker.',{a:'res cod',f:'sup>res sup>cod',p:{sup:'research first'}}],
['Parallel','t','Run in parallel','<p>Independent sub-tasks run at the same time, and their results merge back into shared state.</p>','g:Parallel branches cut latency, not cost.',{f:'res=sup cod=sup'}],
['Handoff','t','Handoffs','<p>A specialist can pass control straight to another agent with context, like support transferring a caller to billing.</p>','g:Pass a summary on handoff, not the whole history.',{a:'rev',f:'cod>rev rev~cod',p:{rev:'fix test 3'}}],
['Choose','r','Router or supervisor?','<p>A router picks one agent per request. A supervisor keeps coordinating over many steps.</p>','k:Every extra agent adds tokens and failure points; add them only when evals improve.',{a:'out',f:'rev>out out=user'}]
]});

LESSON('hitl',{m:10,lv:'Intermediate',
n:{agent:['Agent','plans action','sky'],int:['Interrupt','pause graph','peach'],human:['Human','approves','panel2'],ck:['Checkpoint','saved state','lav'],act:['Action','refund','rose'],log:['Audit log','who approved','sage']},
s:[
['Risky acts','p','Some actions need a human','<p>Refunds, client emails and database writes are costly to get wrong.</p><p>Full autonomy is rarely the right first step.</p>','k:Autonomy is earned with evals and track record.',{a:'agent act',f:'agent>act',p:{act:'refund ₹5,000'}}],
['Interrupt','t','Pause with an interrupt','<p>Before a risky node, the graph pauses and surfaces the planned action.</p>','g:Show the exact arguments, not a vague summary.',{a:'int',f:'agent>int',p:{int:'awaiting approval'}}],
['Wait','t','Save and wait','<p>State is checkpointed, so the pause can last minutes or days without holding a process open.</p>','g:Notify the approver in Slack or email with a link.',{a:'ck',f:'int>ck'}],
['Decide','t','Approve, edit or reject','<p>The human approves, edits the arguments or rejects with a reason.</p><p>The graph resumes from the checkpoint with that input.</p>','k:Edits are training data: they show where the agent is wrong.',{a:'human',f:'int>human human=int',p:{human:'edit: ₹2,000'}}],
['Record','r','Act and record','<p>The approved action runs, and the decision is logged with who approved what.</p>','k:Tier actions: automatic for low risk, approval for high risk.',{a:'log',f:'int>act act>log'}]
]});

LESSON('pydantic-ai',{m:10,lv:'Intermediate',
n:{dep:['Deps','db, user','lav'],agent:['Agent','typed','sky'],tool:['Tool','typed args','peach'],llm:['LLM','any provider','butter'],val:['Validation','Pydantic','sage'],out:['Result','OrderStatus','slate']},
s:[
['Strings','p','Agents that return strings','<p>Many frameworks hand back raw text and loose dicts.</p><p>The bugs show up in production, not in your editor.</p>','k:Types move errors to the boundary, where they are cheap.',{a:'agent llm',f:'agent>llm llm=agent'}],
['Typed out','t','A typed result','<p>Declare the output type, and PydanticAI validates the model\'s answer against it, retrying on failure.</p>','g:Your IDE now autocompletes agent results.',{a:'val out',f:'llm>val val>out',code:'agent = Agent(\n    "openai:gpt-4o",\n    output_type=OrderStatus,\n)'}],
['Typed tools','t','Typed tools','<p>Tools are plain Python functions with type hints. The schema comes from the signature, and arguments are validated.</p>','g:The docstring becomes the tool description.',{a:'tool',f:'llm>tool tool=llm',p:{tool:'get_order(id: int)'}}],
['Deps','t','Dependency injection','<p>Database handles and user context are passed in as typed dependencies, so agents are easy to test with fakes.</p>','g:Inject the user ID; never let the model choose it.',{a:'dep',f:'dep>agent',p:{dep:'user_id=17'}}],
['Swap','r','Swap models freely','<p>Change provider with one string, and run the same evals across models.</p>','k:Typed agents are easier to test, refactor and trust.',{f:'agent>llm'}]
]});

LESSON('mcp-a2a',{m:14,lv:'Intermediate',
n:{host:['Host app','Claude, IDE','sky'],client:['MCP client','per server','lav'],server:['MCP server','your tools','butter'],sys:['Jira / DB','real system','peach'],other:['Other agent','A2A','rose'],card:['Agent card','skills','sage']},
s:[
['N × M','p','Too many integrations','<p>Every app wiring every tool by hand means endless custom glue.</p><p>MCP standardises how AI apps connect to tools and data.</p>','k:Build a tool once as an MCP server; every MCP host can use it.',{a:'host sys'}],
['Client/server','t','Client and server','<p>The host runs one MCP client per server. Servers expose tools, resources and prompts over JSON-RPC, through stdio or HTTP.</p>','g:Resources are read-only data; tools take actions.',{a:'client server',f:'host>client client>server',p:{server:'tools/list'}}],
['Call','t','Call a tool','<p>The model picks a tool, the client sends <code>tools/call</code>, and the server talks to the real system and returns the result.</p>','g:Return short, structured results; they land in the context window.',{f:'server>sys sys=server server=client',p:{sys:'create_issue'}}],
['A2A','t','Agent to agent','<p>A2A lets agents built by different teams work together. Each publishes an agent card listing its skills, and others send it tasks.</p>','g:A2A tasks can run long and stream progress updates.',{a:'other card',f:'host>card card>other other=host',p:{card:'skills: invoicing'}}],
['Both','r','Use both','<p>MCP connects an agent to tools. A2A connects agents to each other.</p>','k:Secure MCP servers like any API: auth, least privilege, input validation.',{f:'host>client host>card'}]
]});

LESSON('harness',{m:12,lv:'Advanced',
n:{task:['Task','input','panel2'],loop:['Loop','plan → act','sky'],tools:['Tools','sandboxed','peach'],lim:['Limits','steps, cost','rose'],mem:['Memory','files, notes','lav'],rec:['Recovery','retry, fallback','sage']},
s:[
['Not the model','p','The model is only part of it','<p>The harness is everything around the model: the loop, tools, context, limits and error handling.</p><p>Two products on the same model can differ hugely because of it.</p>','k:Agent quality = model × harness.',{a:'task loop',f:'task>loop'}],
['Sandbox','t','Tools in a sandbox','<p>Give the agent well-described tools, and run code in a sandbox with no access to secrets.</p>','g:Fewer, sharper tools beat many overlapping ones.',{a:'tools',f:'loop>tools tools=loop'}],
['Limits','t','Set hard limits','<p>Cap steps, tokens, time and spend per task, and stop loops that repeat the same action.</p>','g:Detect "same tool, same arguments" three times in a row.',{a:'lim',f:'loop>lim',p:{lim:'max 25 steps, $0.50'}}],
['Memory','t','Memory outside the window','<p>Long tasks overflow the window, so the harness writes notes and progress to files and reloads only what\'s needed.</p>','g:A to-do file is the simplest memory that works.',{a:'mem',f:'loop>mem mem=loop'}],
['Recover','r','Recover from failure','<p>On tool errors, bad JSON or timeouts, the harness retries, repairs or falls back to another model instead of crashing.</p>','k:Log every step; traces are how you debug agents.',{a:'rec',f:'tools>rec rec~loop',p:{rec:'retry with the error'}}]
]});
