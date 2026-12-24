import torch
from transformers import AutoTokenizer,UMT5EncoderModel,UMT5Config
from gguf import GGUFReader,quants
import re
from motion2 import P
c=UMT5Config(vocab_size=256384,d_model=4096,d_kv=64,d_ff=10240,num_layers=24,num_heads=64,feed_forward_proj='gated-gelu',relative_attention_num_buckets=32,relative_attention_max_distance=128,dropout_rate=0.,tie_word_embeddings=False)
with torch.device('meta'): m=UMT5EncoderModel(c)
N={'attn_q':'layer.0.SelfAttention.q','attn_k':'layer.0.SelfAttention.k','attn_v':'layer.0.SelfAttention.v','attn_o':'layer.0.SelfAttention.o','attn_rel_b':'layer.0.SelfAttention.relative_attention_bias','attn_norm':'layer.0.layer_norm','ffn_gate':'layer.1.DenseReluDense.wi_0','ffn_up':'layer.1.DenseReluDense.wi_1','ffn_down':'layer.1.DenseReluDense.wo','ffn_norm':'layer.1.layer_norm'}
tk=AutoTokenizer.from_pretrained('te/tokenizer')
import motion,gc; Q=dict(P); Q['_old_turn']=motion.P['turn']; IDS=sorted({i for p in Q.values() for i in tk(p).input_ids}|{0}); MP={v:i for i,v in enumerate(IDS)}
c.vocab_size=len(IDS)
with torch.device('meta'): m=UMT5EncoderModel(c)
sd={}
for t in GGUFReader('gg/te.gguf').tensors:
    n=t.name; w=torch.from_numpy(quants.dequantize(t.data[IDS],t.tensor_type).copy()).to(torch.bfloat16) if n=='token_embd.weight' else torch.from_numpy(quants.dequantize(t.data,t.tensor_type).copy()).to(torch.bfloat16)
    if n=='token_embd.weight': sd['shared.weight']=sd['encoder.embed_tokens.weight']=w
    elif n=='enc.output_norm.weight': sd['encoder.final_layer_norm.weight']=w
    else: a=re.match(r'enc\.blk\.(\d+)\.(\w+)\.weight',n); sd[f'encoder.block.{a[1]}.{N[a[2]]}.weight']=w
r=m.load_state_dict(sd,strict=False,assign=True); print(r); assert not r.missing_keys and not r.unexpected_keys; m.eval(); del sd
out={}
with torch.no_grad():
    for k,p in Q.items():
        t=tk(p,max_length=512,truncation=True,return_tensors='pt'); e=m(t.input_ids.apply_(lambda v:MP[v]),attention_mask=t.attention_mask).last_hidden_state[0]; z=torch.zeros(512,4096,dtype=e.dtype); z[:len(e)]=e; out[k]=z.clone()
o=torch.load('emb.pt')['turn'].float(); q=out.pop('_old_turn').float(); print('match with earlier encoder',torch.nn.functional.cosine_similarity(o[:20],q[:20]).mean().item(),flush=True)
torch.save(out,'emb2.pt'); print('ENC',flush=True)
