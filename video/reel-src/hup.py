import json,glob,subprocess,sys
key,names=sys.argv[1],sys.argv[2:]
txt=None
def walk(o):
    global txt
    if isinstance(o,str):
        if '"uploads"' in o and key in o and o.lstrip().startswith('{'): txt=o
    elif isinstance(o,dict):
        for v in o.values(): walk(v)
    elif isinstance(o,list):
        for v in o: walk(v)
for f in glob.glob('/root/.claude/projects/-home-user/*.jsonl'):
    for line in open(f):
        if key in line and 'upload_url' in line:
            try: walk(json.loads(line))
            except Exception: pass
for n,u in zip(names,json.loads(txt)['uploads']):
    ct='image/png' if n.endswith('png') else 'image/jpeg'
    r=subprocess.run(['curl','-sS','-o','/dev/null','-w','%{http_code}','-X','PUT','-H','Content-Type: '+ct,'--data-binary','@'+n,u['upload_url']],capture_output=True,text=True)
    print(n,u['media_id'],r.stdout)
