import whisper, json, sys
m=whisper.load_model('small')
for i in range(5):
    r=m.transcribe(f'seg{i}.wav',language='id',fp16=False,word_timestamps=True)
    json.dump([[w['word'],w['start'],w['end']] for s in r['segments'] for w in s['words']],open(f'words{i}.json','w'))
    print('done',i,flush=True)
