import json,re
S=open('/tmp/claude-0/-home-user/c611b2af-fd68-5b06-9520-8b3a332e0731/scratchpad/story.txt').read()
secs={};order=[]
for blk in S.split('## ')[1:]:
    head,*rows=blk.strip('\n').split('\n')
    key=re.sub(r'\s*\[.*\]$','',head).strip();order.append(key)
    secs[key]=[r.strip().split('|',2) for r in rows if r.strip()]
def L(key): return [(w,t.replace('\\n','\n').replace(' (pool)','')) for k,w,t in secs[key]]
def toast(t):
    m=re.match(r'<em>(.*?)</em>(.*)',t); return f'{m.group(1)}: {m.group(2)}' if m else t
CAST=[('corvus','Corvus','#4b6fd6'),('deb','Deb','#d94f7a'),('narr','Narration','#8f8a80'),('gwen','Gwendolyn','#3f9b4b'),('sheldon','Sheldon','#6b8e23'),('gerald','Gerald','#b5651d'),('paulette','Paulette','#c2185b'),('lionel','Lionel Pemberton, Esq.','#546e7a'),('celestine','Celestine','#c62828'),('dan','Officer Dan','#0d47a1'),('reyes','Officer Reyes','#5c6bc0'),('duncan','Duncan','#7cb342'),('security','Security','#607d8b')]
byname={n:'c-'+i for i,n,_ in CAST}; byname['(anyone)']='c-security'
scenes=[];links=[]
class Sc:
    def __init__(s,id,label):
        s.id=id;s.label=label;s.nodes=[];s.edges=[];s.cast=[];s.n=0;s.e=0
        s.start=s.add('start');scenes.append(s)
    def add(s,t,**k):
        s.n+=1;nid=f'{s.id}-n{s.n}';d={'id':nid,'t':t};d.update(k)
        if t=='line' and k['who'] not in s.cast: s.cast.append(k['who'])
        s.nodes.append(d);return nid
    def edge(s,a,b,k='f'):
        s.e+=1;s.edges.append({'id':f'{s.id}-e{s.e}','a':a,'b':b,'k':k})
    def lines(s,prev,rows):
        ids=[]
        for w,t in rows:
            n=s.add('line',who=byname[w],text=t);s.edge(prev,n);prev=n;ids.append(n)
        return prev,ids
    def flow(s,prev,t,text=''):
        n=s.add(t,text=text);s.edge(prev,n);return n
    def side(s,at,k,t,text,**kw):
        # append to the end of that side's chain
        cur=at;kind=k
        while True:
            nx=[e for e in s.edges if e['a']==cur and e['k']==(kind if cur==at else 'c')]
            if not nx: break
            cur=nx[0]['b']
        n=s.add(t,text=text,side=k,**kw);s.edge(cur,n,k if cur==at else 'c');return n
    def doc(s): return {'id':s.id,'label':s.label,'cast':s.cast,'nodes':s.nodes,'edges':s.edges}
def link(a,ex,b): links.append({'from':a.id,'exit':ex,'to':b.id})

s1=Sc('s01','Ch 1 · Corvus: the tip');p,ids=s1.lines(s1.start,L('ch1 Corvus'))
s1.side(ids[-1],'R','quest','Ask Deb at the market about Celestine',mode='assign');e1=s1.flow(p,'end','Goes to see Deb')
s2=Sc('s02','Ch 2 · Deb: six heads of lettuce');p,ids=s2.lines(s2.start,L('ch2 Deb'))
s2.side(ids[-1],'R','quest','Find the quiet pond past the duck pond, by the hedges',mode='assign');e2=s2.flow(p,'end','Goes to the quiet pond')
s3=Sc('s03','Ch 3 · The quiet pond');p,ids=s3.lines(s3.start,L('ch3 Narration'))
s3.side(ids[0],'L','prop','Fresh lettuce, a turtle-sized deck chair, an envelope addressed to SHELDON, THE POND')
s3.side(ids[-1],'R','quest','Ask at the bank about Celestine',mode='assign');e3=s3.flow(p,'end','Goes to the bank')
s4=Sc('s04','Ch 4 · Gwendolyn: the vault questions');p,ids=s4.lines(s4.start,L('ch4 Gwendolyn'))
s4.side(ids[-1],'L','prop','Invitation: THE PORT REGAL GALA (left on the counter)')
s4.side(ids[-1],'R','quest','Talk to Sheldon',mode='assign');e4=s4.flow(p,'end','Goes to Sheldon')
s5=Sc('s05','Ch 5 · Sheldon: the confession');p,ids=s5.lines(s5.start,L('ch5 Sheldon'))
g1=s5.flow(p,'goose','Forgive him');p1,ids1=s5.lines(g1,L('ch5 Sheldon · if you pick “Forgive him”'))
s5.side(ids1[-1],'R','prop',"Celestine’s security schedule. "+toast(secs['ch5 The schedule'][0][2]).split(': ',1)[1])
s5.side(ids1[-1],'R','quest','Get into the city: see Gerald',mode='assign')
e5a=s5.flow(p1,'end','Forgave Sheldon')
g2=s5.flow(p,'goose','Don’t forgive him');p2,_=s5.lines(g2,L('ch5 Sheldon · if you pick “Don’t forgive him”'))
s5.side(_[-1],'R','quest','Get into the city: see Gerald',mode='assign')
e5b=s5.flow(p2,'end','Didn’t forgive Sheldon')
s5b=Sc('s05b','Ch 5 · Visiting Sheldon later');p,ids=s5b.lines(s5b.start,[('Sheldon',t) for w,t in L('ch5 Visiting Sheldon later')[1:]][:1])
ga=s5b.flow(p,'goose','Forgive him after all');pa,ia=s5b.lines(ga,L('ch5 Sheldon · if you pick “Forgive him after all”'));ea=s5b.flow(pa,'end','Forgave him after all')
gb=s5b.flow(p,'goose','Ask for Celestine’s security schedule');pb,ib=s5b.lines(gb,L('ch5 Sheldon · if you pick “Ask for Celestine’s security schedule”'))
s5b.side(ib[-1],'R','prop',"Celestine’s security schedule (security stands at the bar every half minute, for eight seconds)")
eb=s5b.flow(pb,'end','Has the schedule')
gc=s5b.flow(p,'goose','Leave'); ec=s5b.flow(gc,'end','Left him to wait')
s6=Sc('s06','Ch 6 · Gerald: the route');p,ids=s6.lines(s6.start,L('ch6 Gerald'))
s6.side(ids[-1],'R','quest','Get a reason to be at the gala: see Paulette',mode='assign');e6=s6.flow(p,'end','Goes to Paulette')
s7=Sc('s07','Ch 7 · Paulette: the tuxedo');p,ids=s7.lines(s7.start,L('ch7 Paulette'))
s7.side(ids[2],'R','prop','Tuxedo (on the house)')
s7.side(ids[-1],'R','action','Goose puts on the tuxedo. '+toast(secs['ch7 Wearing the tuxedo'][0][2]))
s7.side(ids[-1],'R','quest','Drive east to Port Regal',mode='assign');e7=s7.flow(p,'end','Heads for Port Regal')
s8=Sc('s08','Ch 8 · The road to Port Regal')
t=[toast(x[2]) for x in secs['ch8 On the way']]
a=s8.flow(s8.start,'goose','Arrive without the tuxedo');s8.side(a,'R','action',t[0]);e8a=s8.flow(a,'end','Sent back for the tuxedo')
b=s8.flow(s8.start,'goose','Arrive with the police behind you');s8.side(b,'R','action',t[1]);e8b=s8.flow(b,'end','Told to lose the police')
c=s8.flow(s8.start,'goose','Arrive in the tuxedo, nobody following');e8c=s8.flow(c,'end','Into the gala')
s9=Sc('s09','Ch 9 · The gala');p,ids=s9.lines(s9.start,L('ch9 Lionel Pemberton, Esq.'))
s9.side(ids[0],'L','action',toast(secs['ch9 Arriving at the gala'][0][2]))
s9.side(ids[-1],'R','quest','Put the evidence on the stage (0/3). Security takes a break at the bar.',mode='assign')
ga=s9.flow(p,'goose','Sneak the evidence onto the stage');s9.side(ga,'R','action','Stage progress: '+toast(secs['ch9 The gala: guests and notices'][0][2]).split(': ',1)[1]);e9a=s9.flow(ga,'end','All the evidence is on stage')
gb=s9.flow(p,'goose','Get spotted carrying evidence');e9b=s9.flow(gb,'end','Caught by security')
s9b=Sc('s09b','Ch 9 · Caught by security');p,ids=s9b.lines(s9b.start,[('(anyone)',secs['ch9 Caught by security'][0][2])])
s9b.side(ids[0],'R','action',toast(secs['ch9 Caught by security'][1][2]));e9c=s9b.flow(p,'end','Back at the door')
s10=Sc('s10','Ch 10 · The honk');g=s10.flow(s10.start,'goose','Honk into the stage microphone')
p,ids=s10.lines(g,[('Celestine',secs['ch10 The honk'][0][2])]+L('ch10 Narration, Celestine, Officer Dan'))
s10.side(ids[1],'L','action','Every speaker in the ballroom plays the honk. The strings stop.')
s10.side(ids[2],'L','action','The screen behind the stage lights up: floor plan, ledger, the lettuce receipt')
s10.side(ids[-1],'L','action','Officers lead Celestine out past the champagne tower')
s10.side(ids[-1],'R','quest','Clear your name',mode='complete');e10=s10.flow(p,'end','Credits')
s11=Sc('s11','Epilogue · After the credits')
t=[toast(x[2]) for x in secs['ch11 After the credits']]
p,ids=s11.lines(s11.start,L('ch11 Officer Dan, Duncan, Officer Reyes'))
s11.side(ids[0],'L','action',t[0]);s11.side(ids[-1],'R','action',t[1]);e11=s11.flow(p,'end','The end')
link(s1,e1,s2);link(s2,e2,s3);link(s3,e3,s4);link(s4,e4,s5);link(s5,e5a,s6);link(s5,e5b,s5b);link(s5,e5b,s6)
link(s5b,ea,s6);link(s5b,eb,s6);link(s6,e6,s7);link(s7,e7,s8);link(s8,e8a,s7);link(s8,e8c,s9);link(s9,e9a,s10);link(s9,e9b,s9b);link(s9b,e9c,s9);link(s10,e10,s11)
pos={'s01':[0,0],'s02':[320,0],'s03':[640,0],'s04':[960,0],'s05':[0,330],'s06':[640,330],'s07':[960,330],'s08':[1280,330],'s05b':[320,520],'s09':[0,800],'s10':[640,800],'s11':[960,800],'s09b':[320,1000]}
meta={'v':1,'cast':[{'id':'c-'+i,'name':n,'color':c} for i,n,c in CAST],'links':links,'pos':pos,'order':[s.id for s in scenes]}
proj={'meta':meta,'scenes':{s.id:s.doc() for s in scenes}}
json.dump(proj,open('/tmp/claude-0/-home-user/c611b2af-fd68-5b06-9520-8b3a332e0731/scratchpad/tree/seed.json','w'),ensure_ascii=False)
ops=[{'action':'set','collection':'proj','doc_id':'meta','data':meta}]+[{'action':'set','collection':'proj','doc_id':s.id,'data':s.doc()} for s in scenes]
json.dump(ops,open('/tmp/claude-0/-home-user/c611b2af-fd68-5b06-9520-8b3a332e0731/scratchpad/tree/ops.json','w'),ensure_ascii=False)
print(len(scenes),sum(len(s.nodes) for s in scenes),len(json.dumps(proj)))
