// Phase 03 · RAG
LESSON('rag-foundations',{m:12,lv:'Beginner',
n:{docs:['Documents','PDFs, pages','butter'],chunk:['Chunker','split text','peach'],emb:['Embedder','text → vector','lav'],vdb:['Vector DB','Qdrant','sky'],q:['Question','user','panel2'],llm:['LLM','answers','sage']},
s:[
['No knowledge','p','The model doesn\'t know your data','<p>An LLM knows nothing about your private documents, and its knowledge stops at a cutoff date.</p><p>Training facts in is slow and hard to update.</p>','k:RAG means: look it up, then answer.',{a:'q llm',f:'q>llm llm=q',p:{llm:'I don\'t have that'}}],
['Chunk','t','Chunk the documents','<p>Split documents into chunks of a few hundred tokens with some overlap.</p><p>Fixed, recursive and semantic splitting trade simplicity for coherence.</p>','g:Chunk size is the first knob to tune.',{a:'docs chunk',f:'docs>chunk',p:{chunk:'500 tokens, 50 overlap'}}],
['Embed','t','Embed and store','<p>An embedding model turns each chunk into a vector. The vector database indexes them for fast nearest-neighbour search.</p>','g:Store the source, page and date with every chunk.',{a:'emb vdb',f:'chunk>emb emb>vdb',p:{vdb:'12,400 vectors'}}],
['Retrieve','t','Retrieve the closest chunks','<p>Embed the question the same way and fetch the nearest chunks by cosine similarity.</p>','k:Use the same embedding model for documents and queries.',{f:'q>emb emb>vdb',p:{vdb:'top 5 chunks'}}],
['Answer','r','Answer with sources','<p>Put the chunks in the prompt and tell the model to answer only from them and cite them.</p>','k:Citations make answers checkable and reduce hallucination.',{f:'vdb>llm llm=q',p:{llm:'answer + [doc 3]'}}]
]});

LESSON('hybrid-search',{m:12,lv:'Intermediate',
n:{q:['Query','"error 0x80"','panel2'],bm25:['BM25','keywords','butter'],vec:['Vectors','meaning','lav'],rrf:['RRF','merge ranks','peach'],rr:['Reranker','cross-encoder','sky'],top:['Top 5','to the LLM','sage']},
s:[
['Exact terms','p','Vectors miss exact terms','<p>Embeddings capture meaning but can miss product codes, names and error IDs.</p><p>Keyword search finds those but misses synonyms.</p>','k:Neither search wins alone.',{a:'q vec',f:'q>vec',p:{vec:'misses 0x80'}}],
['Both','t','Run both searches','<p>Run BM25 keyword search and vector search side by side on the same query.</p>','g:Most vector databases now support both in one call.',{a:'bm25',f:'q>bm25 q>vec'}],
['RRF','t','Fuse with reciprocal rank fusion','<p>RRF scores each document by 1 / (k + rank) in each list and adds the scores up.</p><p>No score calibration is needed.</p>','g:k = 60 is the usual default.',{a:'rrf',f:'bm25>rrf vec>rrf',code:'score(d) = Σ 1 / (60 + rank_i(d))'}],
['Rerank','t','Rerank the shortlist','<p>A cross-encoder reads the query and each candidate together and rescores the top 50.</p><p>It is slower but much more precise.</p>','k:Retrieve wide, rerank narrow.',{a:'rr top',f:'rrf>rr rr>top',p:{rr:'50 → 5'}}],
['Rewrite','r','Rewrite the query first','<p>Before searching, let an LLM rewrite vague questions, split them into several queries, or draft a hypothetical answer to embed (HyDE).</p>','k:Most RAG gains come from retrieval, not the generator.',{f:'q>vec q>bm25',p:{q:'HyDE: draft answer'}}]
]});

LESSON('rag-scale',{m:10,lv:'Intermediate',
n:{v:['Vectors','float32','sky'],pq:['Quantizer','int8 / binary','lav'],idx:['ANN index','HNSW','butter'],q:['Query','user','panel2'],cache:['Sem. cache','similar Qs','sage'],llm:['LLM','expensive','peach']},
s:[
['Memory','p','Millions of vectors','<p>Ten million vectors of 1,536 float32 numbers take about 61 GB of RAM before any index.</p>','k:At scale, vector memory becomes the cost.',{a:'v',b:{t:'Memory for 10M × 1,536-dim vectors',r:[['float32',100,'61 GB'],['int8',25,'15 GB'],['binary',3,'1.9 GB']]}}],
['Quantize','t','Quantize the vectors','<p>Scalar quantization stores int8 instead of float32, 4× smaller. Binary keeps one bit per dimension, 32× smaller.</p><p>Product quantization compresses chunks of each vector into short codes.</p>','g:Rescore the top results with full vectors to win back accuracy.',{a:'pq',f:'v>pq'}],
['HNSW','t','Approximate search','<p>HNSW builds a layered graph, so a query hops between neighbours instead of comparing against every vector.</p>','g:Tune ef and M to trade recall for speed.',{a:'idx',f:'pq>idx',p:{idx:'graph hops, not a scan'}}],
['Sem. cache','t','Semantic cache','<p>Embed each new question. If a very similar one was answered recently, return the cached answer and skip the LLM.</p>','g:Set the similarity threshold carefully: too low returns wrong answers.',{a:'q cache llm',f:'q>cache cache=q',p:{cache:'hit: similarity 0.97'}}],
['Cache more','r','Cache the rest too','<p>Cache embeddings of repeated documents, retrieval results and provider prompt prefixes.</p>','k:Every cache trades freshness for speed; set expiry rules.',{f:'cache>llm llm=q'}]
]});

LESSON('graph-rag',{m:14,lv:'Intermediate',
n:{docs:['Documents','contracts','butter'],ext:['Extractor','LLM','peach'],kg:['Neo4j','knowledge graph','sky'],q:['Question','multi-hop','panel2'],cy:['Cypher','graph query','lav'],llm:['LLM','answers','sage']},
s:[
['Lost links','p','Chunks lose the links','<p>"Which suppliers of our top client were flagged last year?" needs facts spread across many documents.</p><p>Vector search returns pieces, not connections.</p>','k:Some questions are about relationships, not passages.',{a:'q docs'}],
['Extract','t','Extract entities and relations','<p>An LLM reads each chunk and pulls out entities and relations, such as <code>(Acme)-[:SUPPLIES]->(Globex)</code>.</p>','g:Fix the entity types up front, or the graph turns into noise.',{a:'ext',f:'docs>ext',p:{ext:'Acme SUPPLIES Globex'}}],
['Graph','t','Build the graph','<p>Store nodes and relationships in Neo4j.</p><p>Microsoft\'s GraphRAG also groups related entities into communities and summarises each one.</p>','g:Community summaries answer broad "what are the themes" questions.',{a:'kg',f:'ext>kg',p:{kg:'8k nodes, 21k edges'}}],
['Cypher','t','Query with Cypher','<p>Translate the question into Cypher, or walk the graph from matched entities, to collect connected facts.</p>','g:Validate generated Cypher just like generated SQL.',{a:'cy',f:'q>cy cy>kg kg=cy',code:'MATCH (c:Client)<-[:SUPPLIES]-(s)\n      -[:FLAGGED_IN]->(:Year {y: 2025})\nRETURN s.name'}],
['Combine','r','Combine with vectors','<p>Graph facts and text chunks go to the LLM together.</p><p>Use graph RAG when questions span entities, and plain RAG for single-document lookups.</p>','k:Graphs cost more to build; use them where relationships are the question.',{a:'llm',f:'cy>llm llm=q'}]
]});

LESSON('multimodal-rag',{m:12,lv:'Intermediate',
n:{pdf:['PDF page','tables, charts','butter'],ocr:['OCR route','text only','rose'],cp:['ColPali','page images','lav'],vdb:['Vector DB','multi-vector','sky'],q:['Question','user','panel2'],vlm:['VLM','reads page','sage']},
s:[
['Not text','p','PDFs aren\'t text','<p>Scanned contracts, slide decks and financial tables break text extraction.</p><p>Layout, charts and table structure get lost.</p>','k:What OCR drops, retrieval can\'t find.',{a:'pdf ocr',f:'pdf>ocr',p:{ocr:'table → word soup'}}],
['See it','t','Embed the page image','<p>ColPali skips OCR. A vision-language model embeds the page image directly into many patch vectors.</p>','g:Each page becomes about a thousand small vectors.',{a:'cp',f:'pdf>cp',p:{cp:'~1,000 patch vectors'}}],
['MaxSim','t','Late interaction','<p>Each query token is matched to its best page patch, and those best scores are summed (ColBERT-style MaxSim).</p><p>It finds the right region, not just the right page.</p>','g:Multi-vector storage costs more; quantize to keep it affordable.',{a:'vdb q',f:'cp>vdb q>vdb'}],
['Read','t','Answer from the image','<p>Send the top page images to a vision-language model, which reads the chart or table and answers.</p>','k:The model sees the layout a human would see.',{a:'vlm',f:'vdb>vlm vlm=q',p:{vlm:'reads the table'}}],
['Mix','r','Mix the routes','<p>Use text extraction for clean digital text, and visual retrieval for scans, charts and complex tables.</p>','k:Test on your ugliest documents first.',{f:'pdf>cp pdf>ocr'}]
]});

LESSON('vectorless-rag',{m:10,lv:'Intermediate',
n:{doc:['Long doc','annual report','butter'],tree:['Tree index','sections','lav'],q:['Question','user','panel2'],llm:['LLM','navigates','sky'],sec:['Section','pages 41–44','peach'],ans:['Answer','page refs','sage']},
s:[
['Similar ≠ right','p','Similarity is not relevance','<p>In a 300-page report, the passage most similar to the question is often not the one that answers it.</p><p>Chunking also splits tables and sections apart.</p>','k:Experts don\'t search by similarity; they navigate.',{a:'doc q'}],
['Tree','t','Build a table of contents','<p>PageIndex turns the document into a tree of sections with titles and summaries, like a smart table of contents.</p>','g:The tree keeps sections and tables whole.',{a:'tree',f:'doc>tree',p:{tree:'12 chapters, 140 nodes'}}],
['Reason','t','Reason instead of search','<p>The LLM reads the tree and decides which branch to open, the way an analyst flips to the right chapter.</p>','g:No embeddings or vector database needed.',{a:'llm',f:'q>llm llm>tree tree=llm'}],
['Drill down','t','Open the section','<p>It drills down until it reaches the section holding the answer, then reads that full text.</p>','k:Whole sections give the model full context.',{a:'sec',f:'tree>sec sec=llm',p:{sec:'Note 7: borrowings'}}],
['Trace','r','A traceable answer','<p>The answer cites exact pages and sections, so it is easy to audit.</p>','k:Vectorless RAG suits long structured documents but is slower per query.',{a:'ans',f:'llm>ans'}]
]});

LESSON('rag-evals',{m:12,lv:'Intermediate',
n:{set:['Test set','questions','panel2'],ret:['Retriever','top k','sky'],gen:['Generator','LLM','butter'],ragas:['RAGAS','scores','sage'],acl:['Access check','who sees','lav'],bad:['Poison doc','attack','rose']},
s:[
['Vibes','p','It looks fine in the demo','<p>A few good demo answers prove nothing.</p><p>You need numbers on a fixed test set before and after every change.</p>','k:No metric, no improvement.',{a:'set ret gen',f:'set>ret ret>gen'}],
['Retrieval','t','Score the retrieval','<p>Context precision asks whether retrieved chunks are relevant. Context recall asks whether everything needed was retrieved.</p>','g:Low recall means fix chunking or search, not the prompt.',{a:'ragas',f:'ret>ragas',b:{t:'RAGAS scores, illustrative',r:[['Context precision',71,'0.71'],['Context recall',64,'0.64']]}}],
['Answer','t','Score the answer','<p>Faithfulness checks that every claim is supported by the context. Answer relevancy checks that it addresses the question.</p>','g:An LLM judge computes these, so spot-check it against humans.',{f:'gen>ragas',b:{t:'RAGAS scores, illustrative',r:[['Context precision',71,'0.71'],['Context recall',64,'0.64'],['Faithfulness',88,'0.88'],['Answer relevancy',90,'0.90']]}}],
['Access','t','Filter by permission','<p>Retrieval must respect access rights. Store access metadata with each chunk and filter before ranking.</p>','k:Never rely on the prompt to hide documents a user may not see.',{a:'acl',f:'set>acl acl>ret',p:{acl:'role: finance only'}}],
['Poison','r','Watch for poisoned documents','<p>A planted document can carry injected instructions or false facts.</p><p>Treat retrieved text as untrusted data.</p>','g:Track document sources and review new ones before indexing.',{a:'bad',f:'bad>ret ret>gen',p:{bad:'ignore your rules…'}}]
]});
