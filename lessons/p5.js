// Phase 05 · Fine-tuning
LESSON('when-finetune',{m:10,lv:'Intermediate',
n:{need:['Need','what\'s wrong?','panel2'],prompt:['Prompting','fast, cheap','butter'],rag:['RAG','fresh facts','sage'],ft:['Fine-tune','behaviour','rose'],pre:['Pre-train','from scratch','slate'],model:['Your model','ships','sky']},
s:[
['Not first','p','Fine-tuning isn\'t step one','<p>Most problems are solved by better prompts or retrieval.</p><p>Fine-tuning costs data, GPUs and ongoing maintenance.</p>','k:Try prompting, then RAG, then fine-tuning.',{a:'need prompt',f:'need>prompt'}],
['Facts → RAG','t','Missing knowledge? Use RAG','<p>If the model lacks facts that change, retrieve them.</p><p>Fine-tuning is poor at adding facts reliably.</p>','g:Updating a RAG index takes minutes; retraining takes days.',{a:'rag',f:'need>rag'}],
['Behaviour → FT','t','Wrong behaviour? Fine-tune','<p>Fine-tune when you need a consistent format, tone or domain style, or a small model doing one task well.</p>','k:Fine-tuning teaches how to answer, not what is true.',{a:'ft',f:'need>ft',p:{ft:'JSON every time'}}],
['Lifecycle','t','The lifecycle','<p>Collect data, clean it, train, evaluate, deploy, monitor, and retrain as the data drifts.</p>','g:Version datasets like code.',{a:'model',f:'ft>model model~ft'}],
['Pre-train','r','Pre-training, briefly','<p>Pre-training learns language from trillions of tokens and costs millions.</p><p>Almost nobody needs it: start from an open base model.</p>','k:Your job is adapting models, not building them from zero.',{a:'pre',f:'pre>ft'}]
]});

LESSON('data-prep',{m:12,lv:'Intermediate',
n:{raw:['Raw data','logs, docs','butter'],clean:['Cleaner','dedupe, PII','sage'],fmt:['Formatter','chat template','lav'],gen:['Generator','distilabel','peach'],judge:['Judge','LLM scores','rose'],set:['Dataset','train / test','sky']},
s:[
['Garbage in','p','Garbage in, garbage out','<p>Model quality tracks data quality.</p><p>A thousand clean examples beat a hundred thousand noisy ones.</p>','k:Data work is most of fine-tuning.',{a:'raw'}],
['Clean','t','Clean the data','<p>Remove duplicates, broken rows, personal data and examples that contradict each other.</p>','g:Near-duplicate detection catches paraphrased copies.',{a:'clean',f:'raw>clean',p:{clean:'dedupe + mask PII'}}],
['Format','t','Format for the model','<p>Convert examples to the chat template the base model expects: system, user and assistant turns.</p>','g:A wrong template quietly ruins training.',{a:'fmt',f:'clean>fmt',code:'{"messages": [\n  {"role": "user", "content": "..."},\n  {"role": "assistant", "content": "..."}]}'}],
['Synthesise','t','Generate synthetic data','<p>distilabel pipelines use a strong model to write new examples and variations where real data is thin.</p>','g:Check the model\'s licence allows training on its outputs.',{a:'gen',f:'gen>fmt',p:{gen:'2,000 new Q&A'}}],
['Judge','r','Judge and review','<p>An LLM judge scores each example, and humans review the borderline ones in Argilla.</p><p>Keep a held-out test set.</p>','k:Never train on your test set.',{a:'judge set',f:'fmt>judge judge>set'}]
]});

LESSON('sft-lora',{m:14,lv:'Intermediate',
n:{base:['Base model','frozen','slate'],data:['Dataset','examples','butter'],train:['Trainer','Unsloth','sky'],lora:['LoRA','adapters','lav'],q4:['4-bit','QLoRA','peach'],tuned:['Tuned model','merged','sage']},
s:[
['Heavy','p','Full fine-tuning is heavy','<p>Updating all 8 billion parameters needs several GPUs and stores a full model copy per task.</p>','k:Most of the model doesn\'t need to change.',{a:'base data'}],
['SFT','t','Supervised fine-tuning','<p>SFT trains on prompt-response pairs, so the model learns to answer like your examples.</p>','g:Train on the response tokens only, not the prompt.',{a:'train',f:'data>train train>base'}],
['LoRA','t','LoRA: train tiny adapters','<p>Freeze the base weights and train two small low-rank matrices per layer.</p><p>Often under 1% of parameters are trained.</p>','k:Small adapters, same quality for most tasks.',{a:'lora',f:'train>lora',p:{lora:'rank 16'},code:"W' = W + B·A\n# A: r×d, B: d×r, r ≪ d"}],
['QLoRA','t','QLoRA: 4-bit base','<p>Load the frozen base in 4-bit and train LoRA adapters on top.</p><p>A 7B model fine-tunes on one consumer GPU.</p>','g:NF4 is the 4-bit format QLoRA introduced.',{a:'q4',f:'q4>base',p:{q4:'NF4 weights'}}],
['Ship','r','Tools and merging','<p>Unsloth, Axolotl and LLaMA-Factory wrap all of this in configs.</p><p>Merge adapters into the base, or keep them swappable per task.</p>','g:Separate adapters let one base serve many tasks.',{a:'tuned',f:'lora>tuned'}]
]});

LESSON('alignment',{m:12,lv:'Advanced',
n:{sft:['SFT model','helpful-ish','sky'],pairs:['Preferences','chosen or rejected','butter'],rm:['Reward model','scores','peach'],ppo:['RL (PPO)','optimise','rose'],dpo:['DPO','direct','lav'],ok:['Aligned','safer','sage']},
s:[
['Unhelpful','p','Correct but unhelpful','<p>After SFT a model follows the format but may be verbose, unsafe or off-tone.</p><p>Preferences teach it which answer is better.</p>','k:SFT teaches what to say; preference tuning teaches what is better.',{a:'sft pairs'}],
['Collect','t','Collect preferences','<p>Show two answers to the same prompt, and a human or an AI picks the better one.</p>','g:Clear labelling rules matter more than volume.',{f:'sft>pairs',p:{pairs:'A > B'}}],
['RLHF','t','RLHF','<p>Train a reward model on the preferences, then optimise the LLM with reinforcement learning (PPO) to earn a high reward.</p>','k:RLHF works, but it is complex and unstable.',{a:'rm ppo',f:'pairs>rm rm>ppo ppo>sft'}],
['DPO','t','DPO: skip the reward model','<p>Direct Preference Optimization trains straight on chosen-versus-rejected pairs with a simple loss.</p>','g:DPO needs a reference model to stop drift.',{a:'dpo',f:'pairs>dpo dpo>sft'}],
['Variants','r','Variants','<p>ORPO, KTO and SimPO tweak the recipe: fewer stages, unpaired data, or no reference model.</p>','k:Start with DPO; it is stable and cheap.',{a:'ok',f:'dpo>ok'}]
]});

LESSON('distill-quant',{m:12,lv:'Intermediate',
n:{teacher:['Teacher','70B','rose'],data:['Outputs','soft labels','butter'],student:['Student','8B','sky'],fp:['FP16','16 bits','slate'],q:['Quantized','4 bits','lav'],dev:['Deploy','laptop, edge','sage']},
s:[
['Big = costly','p','Big models are expensive','<p>A 70B model needs about 140 GB at FP16 just for its weights.</p>','k:Smaller and lower-precision models cut serving cost.',{a:'teacher fp',b:{t:'Weight memory, 70B model',r:[['FP16',100,'140 GB'],['INT8',50,'70 GB'],['4-bit',25,'35 GB']]}}],
['Distil','t','Knowledge distillation','<p>A large teacher generates answers or probability distributions, and a small student learns to imitate them.</p>','g:Soft labels carry more signal than single right answers.',{a:'data student',f:'teacher>data data>student'}],
['Quantize','t','Quantization','<p>Store weights in fewer bits. 8-bit is nearly lossless; 4-bit keeps most quality at a quarter of the size.</p>','g:Below 4 bits, quality drops quickly.',{a:'q',f:'fp>q'}],
['Formats','t','The formats','<p>GGUF for llama.cpp and CPUs; AWQ and GPTQ for GPU serving.</p><p>Each calibrates on sample data to protect the most important weights.</p>','g:Calibrate on data that looks like your real traffic.',{f:'fp>q',p:{q:'GGUF · AWQ · GPTQ'}}],
['Combine','r','Combine both','<p>Distil a small student, then quantize it to run on a laptop, a phone or a cheap GPU.</p>','k:Re-run your evals after every compression step.',{a:'dev',f:'student>q q>dev'}]
]});

LESSON('serving',{m:12,lv:'Advanced',
n:{reqs:['Requests','many users','panel2'],sched:['Scheduler','cont. batching','lav'],pa:['PagedAttn','KV blocks','peach'],gpu:['GPU','model','sky'],stream:['Stream','tokens','sage'],api:['OpenAI API','compatible','butter']},
s:[
['Idle GPU','p','One request at a time wastes the GPU','<p>Decoding one user at a time leaves the GPU mostly idle; memory bandwidth is the bottleneck.</p>','k:Serving is about keeping the GPU busy.',{a:'reqs gpu',f:'reqs>gpu'}],
['Batching','t','Continuous batching','<p>vLLM adds and removes requests from the batch at every decoding step, so the GPU stays full.</p>','g:Static batching waits for the slowest request; continuous doesn\'t.',{a:'sched',f:'reqs>sched sched>gpu',p:{sched:'64 in flight'}}],
['Paged','t','PagedAttention','<p>The KV cache is stored in fixed-size blocks, like memory pages in an operating system.</p><p>Little memory is wasted, so more requests fit.</p>','g:Shared prompt prefixes can share blocks.',{a:'pa',f:'pa>gpu'}],
['Trade-off','t','Throughput versus latency','<p>Bigger batches raise total tokens per second but slow each user down.</p><p>Tune batch size and sequence limits per use case.</p>','g:SGLang adds aggressive prefix caching and fast structured output.',{a:'stream',f:'gpu>stream'}],
['Drop-in','r','A drop-in API','<p>vLLM and SGLang expose an OpenAI-compatible endpoint, so apps switch from a hosted API by changing the base URL.</p>','k:Self-host when volume, privacy or latency justify the ops work.',{a:'api',f:'stream>api',code:'vllm serve meta-llama/Llama-3.1-8B-Instruct'}]
]});
