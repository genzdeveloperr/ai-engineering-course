// Phase 02 · Model Internals
LESSON('transformers-101',{m:14,lv:'Intermediate',
n:{tok:['Tokens','embedded','butter'],pos:['Position','RoPE / sine','peach'],att:['Attention','multi-head','lav'],ffn:['Feed-forward','per token','sky'],norm:['Add & Norm','residual','slate'],out:['Next token','logits','sage']},
s:[
['Before 2017','p','Reading one word at a time','<p>RNNs read text one token after another, so long inputs were slow and early words faded.</p><p>Transformers read every token in parallel.</p>','k:Parallel reading is why transformers scale on GPUs.',{a:'tok',c:['The','cat','sat','on','the','mat']}],
['Position','t','Add position information','<p>Attention has no built-in sense of order, so position is added to each embedding.</p><p>The 2017 paper used sine waves; most models today use rotary embeddings (RoPE).</p>','g:Without position, "dog bites man" and "man bites dog" look identical.',{a:'pos',f:'pos>tok'}],
['Attention','t','Self-attention','<p>Each token makes a query, a key and a value. Query·key scores decide how much to look at each token, and values are blended by those scores.</p>','k:Attention lets every token gather context from every other token.',{a:'att',f:'tok>att',code:'Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V'}],
['Heads + mask','t','Many heads and a mask','<p>Multi-head attention runs several attentions side by side, each free to track different patterns.</p><p>Decoder models mask future tokens so they cannot peek ahead.</p>','g:Encoder-only models (BERT) see both ways; decoder-only (GPT) see only the past.',{f:'tok>att',p:{att:'8 heads · causal mask'}}],
['FFN','t','Feed-forward and residuals','<p>A feed-forward network then transforms each token on its own.</p><p>Residual connections and layer norm keep very deep stacks trainable.</p>','g:Most of a model\'s parameters live in the feed-forward layers.',{a:'ffn norm',f:'att>ffn ffn>norm'}],
['Stack','r','Stack the block, then predict','<p>Repeat the block dozens of times, then project the last token onto vocabulary logits.</p><p>Encoder-decoder models add cross-attention between two stacks.</p>','k:A transformer is one simple block, repeated.',{a:'out',f:'norm>out norm~att',p:{out:'"mat" 71%'}}]
]});

LESSON('kv-cache',{m:12,lv:'Intermediate',
n:{tok:['New token','step t','butter'],q:['Query','this token','peach'],kv:['KV cache','past K, V','lav'],att:['Attention','q · K','sky'],mem:['GPU memory','limited','rose'],out:['Output','next token','sage']},
s:[
['Wasted work','p','Recomputing is waste','<p>Without a cache, generating token 500 recomputes keys and values for all 499 tokens before it.</p><p>The work grows with every token.</p>','k:Past tokens never change, so their keys and values can be saved.',{a:'tok att out',f:'tok>att att>out'}],
['Cache','t','Cache keys and values','<p>Store each layer\'s keys and values once.</p><p>Each new token computes only its own query, key and value.</p>','g:This is why decoding speed stays roughly flat as the answer grows.',{a:'q kv',f:'tok>q q>att kv>att',p:{kv:'reuse 499 tokens'}}],
['Memory bill','p','The cache costs memory','<p>Cache size grows with layers × heads × context length × batch size.</p><p>Long contexts can need tens of gigabytes per request.</p>','g:KV cache size is often what limits batch size in serving.',{a:'mem',f:'kv>mem',b:{t:'GPU memory, long-context batch',r:[['Weights',45],['KV cache',55]]}}],
['MQA / GQA','t','Share keys: MQA and GQA','<p>Multi-query attention shares one set of keys and values across all heads. Grouped-query attention shares one per group of heads.</p><p>Most open models since Llama 2 70B use GQA.</p>','k:Fewer key/value heads means a much smaller cache.',{p:{kv:'8 groups, not 64 heads'},b:{t:'Relative KV cache size, 64 heads',r:[['MHA',100,'100%'],['GQA (8)',12.5,'12.5%'],['MQA',1.6,'1.6%']]}}],
['Flash + RoPE','r','FlashAttention and long context','<p>FlashAttention computes attention in tiles inside fast on-chip memory: the same result, much faster.</p><p>RoPE scaling stretches position encoding to longer contexts.</p>','k:FlashAttention is exact, not an approximation.',{f:'att>out',p:{att:'tiled, exact'}}]
]});

LESSON('scaling-laws',{m:10,lv:'Intermediate',
n:{n:['Parameters','model size','sky'],d:['Data','tokens','butter'],c:['Compute','FLOPs','peach'],loss:['Loss','goes down','sage'],cap:['Ability','emerges','lav']},
s:[
['Power law','p','Does bigger mean better?','<p>In 2020, Kaplan et al. found that loss falls along a smooth power law as you scale parameters, data and compute.</p>','k:Predictable curves let labs forecast a model before training it.',{a:'n d c loss',f:'n>loss d>loss c>loss'}],
['6ND','t','Compute ≈ 6 × N × D','<p>Training compute is roughly 6 × parameters × training tokens.</p><p>Double either one and you double the bill.</p>','g:This rule of thumb is how training budgets get planned.',{f:'n>c d>c',p:{c:'C ≈ 6·N·D'}}],
['Chinchilla','t','Chinchilla: models were undertrained','<p>DeepMind\'s 2022 Chinchilla study found about 20 training tokens per parameter is compute-optimal.</p><p>GPT-3 had seen fewer than 2.</p>','k:For a fixed budget, a smaller model on more data often wins.',{f:'d>loss',b:{t:'Training tokens per parameter',r:[['GPT-3 (2020)',2,'~1.7'],['Chinchilla (2022)',8,'~20'],['Llama 3 8B (2024)',100,'~1,900']]}}],
['Overtrain','t','Train past the optimum','<p>Modern small models train far beyond 20 tokens per parameter.</p><p>A smaller model costs more to train per point of quality but is far cheaper to serve for years.</p>','g:Inference cost, not training cost, now drives model size.',{f:'d>n',p:{d:'15T tokens, 8B model'}}],
['Flattening','r','Where the curve flattens','<p>Each doubling buys less, and high-quality data is running short.</p><p>Labs now also scale test-time compute by letting models think longer.</p>','k:Scale is one lever; data quality and inference-time compute are others.',{a:'cap',f:'loss>cap',p:{cap:'reasoning at inference'}}]
]});

LESSON('model-families',{m:12,lv:'Intermediate',
n:{tok:['Token','input','butter'],router:['Router','picks experts','lav'],exp:['Experts','2 of 8 active','sky'],think:['Reasoning','thinks first','peach'],slm:['Small model','1–8B','sage'],out:['Output','answer','slate']},
s:[
['Trade-offs','p','One size fits none','<p>Dense giant models are slow and costly per token.</p><p>Three families answer different needs: capacity, accuracy and cost.</p>','k:Model choice is an engineering trade-off.',{a:'tok out',f:'tok>out'}],
['MoE','t','Mixture of experts','<p>A router sends each token to a few expert networks, so a huge model only uses a slice per token.</p><p>Mixtral 8x7B activates about 13B of its 47B parameters.</p>','k:MoE gives big-model knowledge at small-model compute, but all experts must fit in memory.',{a:'router exp',f:'tok>router router>exp exp>out',p:{router:'top-2 routing'}}],
['Reasoning','t','Reasoning models','<p>Models such as OpenAI o1 and DeepSeek-R1 are trained with reinforcement learning to think before answering.</p><p>They trade latency for accuracy on maths, code and planning.</p>','g:Skip reasoning models for simple lookups; they are slower and pricier.',{a:'think',f:'tok>think think>out',p:{think:'thinks 2,000 tokens'}}],
['Small models','t','Small language models','<p>Models of 1 to 8 billion parameters, such as Phi, Gemma and Llama 3.2, run on laptops, phones and cheap GPUs.</p><p>Fine-tuned, they often match big models on one narrow task.</p>','g:Route easy requests to a small model and hard ones to a big one.',{a:'slm',f:'tok>slm slm>out'}],
['Choose','r','Choose by the job','<p>Use a small model for high-volume simple calls, a frontier model for broad skill, and a reasoning model for hard multi-step problems.</p>','k:Decide with evals on your own tasks, not leaderboards.',{f:'tok>router tok>think tok>slm'}]
]});

LESSON('vision-speech',{m:12,lv:'Intermediate',
n:{img:['Image','pixels','butter'],enc:['ViT encoder','patches','peach'],proj:['Projector','to tokens','lav'],llm:['LLM','reads both','sky'],aud:['Audio','waveform','rose'],wsp:['Whisper','speech → text','sage']},
s:[
['Beyond text','p','Beyond text','<p>Real data is images, scans and calls.</p><p>The trick is always the same: turn the signal into vectors an LLM can read.</p>','k:Every modality ends up as tokens in the same space.',{a:'img llm'}],
['Patches','t','Image patches as tokens','<p>A Vision Transformer cuts an image into 16×16 pixel patches and treats each patch as a token.</p>','g:A 224×224 image becomes 196 patches.',{a:'enc',f:'img>enc',p:{enc:'196 patches'}}],
['CLIP','t','CLIP and SigLIP','<p>CLIP trains an image encoder and a text encoder so matching pairs land close together.</p><p>SigLIP swaps the softmax loss for a sigmoid loss that scales better.</p>','g:These shared spaces power image search and zero-shot labelling.',{f:'img>enc',p:{enc:'image ≈ caption'}}],
['VLMs','t','Vision-language models','<p>A projector maps image vectors into the LLM\'s token space, so the model reads pictures and text together.</p>','k:VLMs read charts, screenshots and scanned forms.',{a:'proj',f:'enc>proj proj>llm',p:{llm:'what\'s in this chart?'}}],
['Whisper','r','Speech with Whisper','<p>Whisper turns audio into a spectrogram, and an encoder-decoder transformer writes the transcript.</p><p>Fine-tune it for accents or medical terms.</p>','k:Voice agents chain speech-to-text, an LLM and text-to-speech.',{a:'aud wsp',f:'aud>wsp wsp>llm'}]
]});
