import whisper, json, torch
torch.set_num_threads(4)
m=whisper.load_model('small')
for i in range(2):
    r=m.transcribe(f'raw{i}.wav',language='id',fp16=False,word_timestamps=True)
    json.dump([[w['word'],w['start'],w['end']] for s in r['segments'] for w in s['words']],open(f'words{i}.json','w'))
    open(f'text{i}.txt','w').write(r['text'])
    print('done',i,flush=True)
