// Phase 08 · Enterprise and FDE
LESSON('legacy',{m:12,lv:'Advanced',
n:{user:['Biz user','asks','panel2'],llm:['LLM','text-to-SQL','sky'],schema:['Schema','tables, docs','lav'],val:['SQL guard','read-only','sage'],db:['Oracle/MSSQL','legacy DB','peach'],soap:['SOAP API','XML','butter']},
s:[
['Old systems','p','Data lives in old systems','<p>Enterprise data sits in Oracle, SQL Server and SOAP services built decades ago.</p><p>FDEs connect AI to them without rewriting them.</p>','k:Integrate, don\'t migrate.',{a:'user db soap'}],
['Text-to-SQL','t','Text-to-SQL','<p>Give the model the schema, column descriptions and a few sample rows, and it writes SQL for a business question.</p>','g:Column descriptions matter more than table names.',{a:'llm schema',f:'user>llm schema>llm',p:{llm:'SELECT region, SUM(…)'}}],
['Guard','t','Guard the SQL','<p>Parse the query, allow only SELECT on approved tables, add row limits, and run with a read-only account.</p>','k:Never run model-written SQL with write access.',{a:'val',f:'llm>val val>db',p:{val:'DROP blocked'}}],
['SOAP','t','Wrap the SOAP service','<p>Wrap SOAP and XML services in a small modern tool with typed inputs, so the agent never builds XML by hand.</p>','g:zeep (Python) reads the WSDL and builds the client for you.',{f:'soap=llm',p:{soap:'GetPolicy(id)'}}],
['Explain','r','Explain the result','<p>Results go back to the model, which summarises them and shows the SQL it ran.</p>','k:Show the query; users trust what they can check.',{f:'db=llm llm=user'}]
]});

LESSON('workplace-mcp',{m:10,lv:'Advanced',
n:{slack:['Slack','team chat','butter'],agent:['Agent','orchestrates','sky'],jmcp:['Jira MCP','server','lav'],jira:['Jira','tickets','peach'],auth:['OAuth','user scopes','sage'],smcp:['Slack MCP','server','rose']},
s:[
['Live there','p','Work happens in tools','<p>Requests arrive in Slack and work is tracked in Jira.</p><p>An agent is useful when it lives there too.</p>','k:Meet users where they already work.',{a:'slack agent',f:'slack>agent',p:{slack:'@bot file a bug'}}],
['Servers','t','Wrap the APIs as MCP servers','<p>Expose Slack and Jira as MCP servers with tools such as <code>create_issue</code> and <code>post_message</code>.</p>','g:Official MCP servers exist for many tools; check before building.',{a:'jmcp smcp jira',f:'agent>jmcp jmcp>jira'}],
['As user','t','Act as the user','<p>Use OAuth so the agent acts with the user\'s own permissions, not a super-admin token.</p>','k:The agent should never be able to do more than the user.',{a:'auth',f:'auth>jmcp',p:{auth:'scope: write:issue'}}],
['Loop','t','Close the loop','<p>The agent creates the ticket and replies in the Slack thread with the link.</p>','g:Reply in-thread to keep channels clean.',{f:'jira=jmcp agent>smcp smcp>slack',p:{jira:'BUG-1042'}}],
['Audit','r','Audit everything','<p>Log every tool call with the user, inputs and outputs for compliance.</p>','g:Rate-limit write tools so a looping agent can\'t spam tickets.',{f:'agent>jmcp'}]
]});

LESSON('fde-lifecycle',{m:14,lv:'Advanced',
n:{disc:['Discovery','problem + data','butter'],cls:['Data class','sensitivity','rose'],arch:['Arch + SOW','scope','lav'],build:['Pilot','build + ROI','sky'],uat:['UAT','runbook','peach'],hand:['Handoff','SLAs','sage']},
s:[
['Discovery','t','Technical discovery','<p>Sit with the users. Map the workflow, the data sources, who decides, and what success is worth in money or hours.</p>','k:Start with the workflow, not the model.',{a:'disc',p:{disc:'goal: cut review time'}}],
['Classify','t','Classify the data','<p>Label each source by sensitivity: public, internal, confidential or regulated.</p><p>This decides hosting, masking and access.</p>','g:Regulated data (health, finance) often rules out some providers.',{a:'cls',f:'disc>cls'}],
['SOW','t','Architecture and SOW','<p>Write the design, scope, milestones and acceptance criteria into a statement of work the client signs.</p>','g:Write acceptance criteria as testable statements.',{a:'arch',f:'cls>arch',p:{arch:'4 milestones'}}],
['Pilot','t','Build the pilot and prove ROI','<p>Ship a pilot fast, measure it against the baseline, and present the ROI in the client\'s own numbers.</p>','k:A measured baseline is what makes ROI believable.',{a:'build',f:'arch>build'}],
['UAT','t','User acceptance testing','<p>Users test against written scenarios in a UAT runbook, and issues are fixed before go-live.</p>','g:Include failure scenarios, not just happy paths.',{a:'uat',f:'build>uat uat~build'}],
['Handoff','r','Hand it off','<p>Agree SLAs, monitoring, trust boundaries and who owns what after you leave.</p>','k:The job ends when the client can run it without you.',{a:'hand',f:'uat>hand'}]
]});
