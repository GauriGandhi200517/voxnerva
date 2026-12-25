/* Browser-local English Whisper ASR. Runtime/model asset URLs are fixed. */
const MODEL='Xenova/whisper-tiny.en';
const REV='79fb389fc764e7c395bd330e9531d9d32ada7049';
const RUNTIME='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
const runtimeFiles=/^\/npm\/(?:onnxruntime-web@1\.22\.0-dev\.20250409-89f8206ba4|@huggingface\/transformers@3\.8\.1)\/dist\/ort[-\w.]+\.(?:wasm|mjs)$/;
const modelFiles=new Set(['config.json','generation_config.json','tokenizer.json','tokenizer_config.json','preprocessor_config.json','special_tokens_map.json','normalizer.json','added_tokens.json','vocab.json','merges.txt','onnx/encoder_model_quantized.onnx','onnx/decoder_model_merged_quantized.onnx']);
const realFetch=globalThis.fetch.bind(globalThis);let loading=false,busy=false,transcriber=null;
globalThis.fetch=(resource,opts={})=>{
 const u=new URL(resource instanceof Request?resource.url:resource,self.location.href);const prefix='/'+MODEL+'/resolve/'+REV+'/';let method=opts.method||'GET';
 const allowed=(u.origin==='https://huggingface.co'&&u.pathname.startsWith(prefix)&&modelFiles.has(u.pathname.slice(prefix.length)))||(u.origin==='https://cdn.jsdelivr.net'&&runtimeFiles.test(u.pathname));
 if(!loading||!allowed||u.search||u.hash||!['GET','HEAD'].includes(method))throw Error('Unexpected network request blocked.');
 return realFetch(u.href,{method,credentials:'omit',referrerPolicy:'no-referrer'});
};
function send(id,type,data={}){postMessage({id,type,...data});}
self.onmessage=async({data})=>{
 const id=data?.id;if(!id||busy)return;busy=true;
 try{
  if(data.type==='load'){if(!transcriber){loading=true;try{const {env,pipeline}=await import(RUNTIME);env.allowLocalModels=false;env.allowRemoteModels=true;env.useBrowserCache=true;if(env.backends?.onnx?.wasm){env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;}
   transcriber=await pipeline('automatic-speech-recognition',MODEL,{revision:REV,dtype:'q8',device:'wasm',progress_callback:p=>{if(p.status==='progress'&&Number.isFinite(p.progress))send(id,'progress',{value:Math.round(p.progress),file:String(p.file||'asset').split('/').pop()});}});}finally{loading=false;}}
   send(id,'ready');
  }else if(data.type==='transcribe'&&transcriber){
   const audio=data.audio;if(!(audio instanceof Float32Array)||audio.length===0||audio.length>16000*121)throw Error('Audio duration limit');
   const result=await transcriber(audio,{chunk_length_s:30,stride_length_s:5,return_timestamps:false});
   const text=String(result?.text||'').trim().slice(0,12000);if(!text)throw Error('Empty transcription');send(id,'result',{text});
  }else throw Error('Model not ready');
 }catch(e){send(id,'error',{message:'Local transcription could not complete. You can retry or type/paste your own answer.'});}
 finally{busy=false;loading=false;}
};
