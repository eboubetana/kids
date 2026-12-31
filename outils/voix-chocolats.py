"""Enregistre les voix de « Les mots en chocolat ».
   pip install piper-tts numpy ; python3 outils/voix-chocolats.py dossier-siwis dossier-ljspeech dossier-whisper      (il faut aussi node, ffmpeg et sherpa-onnx)
   Dossiers : vits-piper-fr_FR-siwis-medium et vits-piper-en_US-ljspeech-high (versions « tts-models » du depot GitHub k2-fsa/sherpa-onnx).
   Un mot anglais dit tout seul sort souvent mal : il est coupe a la fin d'une phrase, et whisper (sherpa-onnx-whisper-base.en) garde la premiere version qu'il comprend.
   -> chocolats/voix.bin (petits mp3 bout a bout) et chocolats/voix.js (position de chacun, en octets).
   Cles : f12 le mot francais numero 12, fp12 sa phrase (les deux sont repris de labo/voix.bin), e12 le mot anglais, ep12 sa phrase, eq12 la question, et les consignes ci-dessous."""
import glob,json,os,re,subprocess,sys,tempfile
import numpy as np
from piper_tts import PiperVoice,SynthesisConfig
ICI=os.path.dirname(os.path.abspath(__file__));RAC=os.path.join(ICI,'..');OUT=os.path.join(RAC,'chocolats')
FR={'bonjour':'Bienvenue à la chocolaterie !','but':"Touche une image, puis écris le mot avec les chocolats.",'gigote':'Oh ! Une lettre gigote. Essaie encore !','brille':'Regarde la lettre qui brille !','clavier':'Écris le mot avec le clavier.','piege':'Attention ! Il y a des lettres en trop.',
'b1':'Super !','b2':'Excellent !','b3':'Génial !','b4':"Oui ! C'est ça !",'b5':'Parfait !','b6':'Quel talent !','fin':'Grille réussie. Bravo !','nouveau':'Un nouveau chocolat pour ta boîte !','paillettes':'Il devient tout pailleté !','dore':'Waouh ! Un chocolat doré !','demain':"Reviens demain pour l'étoile dorée !",
'surprise':'Une boîte surprise ! Il y a un cadeau pour ton labo !','or':'La grande grille dorée !','orfin':'Tu as réussi la grande grille ! Tu es la championne des mots !','jour':'La grille du jour !'}
EN={'e-go':"Let's write in English!",'e-b1':'Great job!','e-b2':'Well done!','e-b3':'Very good!','e-b4':'You did it!','e-b5':'Perfect!','e-try':'Oops! Try again!','e-look':'Look at the shiny letter!','e-listen':'Listen, and touch the picture.','e-no':'Listen again.','e-fin':'You finished the puzzle! Hooray!'}
DIT=[('squishi','scouichi'),('slime','slaïme')]
def mots():
    js="global.window=global;require(process.argv[1]);console.log(JSON.stringify([GRILLES.fr.mots.map(m=>m.labo),GRILLES.en.mots.map(m=>[m.mot,m.phrase])]))"
    return json.loads(subprocess.run(['node','-e',js,os.path.abspath(os.path.join(OUT,'grilles.js'))],stdout=subprocess.PIPE,check=True).stdout)
def modele(d,scale):return PiperVoice.load(glob.glob(d+'/*.onnx')[0]),SynthesisConfig(length_scale=scale,noise_scale=.4,noise_w_scale=.45)
def son(v,x):
    v,cf=v;sr=v.config.sample_rate;y=np.concatenate([np.concatenate([c.audio_float_array,np.zeros(int(sr*.16),np.float32)]) for c in v.synthesize(x,syn_config=cf)])
    e=np.where(np.abs(y)>.012)[0];y=y[max(0,e[0]-500):e[-1]+1500]*1.;y*=.85/np.abs(y).max();y[-300:]*=np.linspace(1,0,300);return y,sr
PAREIL={'jeans':['genes'],'eyes':['ayes'],'ball':['bawl'],'feet':['feat'],'bells':['belles'],'pasta':['pastor'],'owl':['ow','owl'],'banana':['ben arner','bananna']}          # what whisper writes when it hears the word well
def brut(v,x,**k):
    v,cf=v;cf=SynthesisConfig(length_scale=k.get('l',1.4),noise_scale=k.get('n',.4),noise_w_scale=k.get('w',.45));return np.concatenate([c.audio_float_array for c in v.synthesize(x,syn_config=cf)]),v.config.sample_rate
def fin(y,sr,trou=10):                                                      # the word after the last pause, with the small burst of a final t or k
    h=sr//100;e=np.array([np.sqrt((y[i:i+h]**2).mean()) for i in range(0,len(y)-h,h)]);on=np.where(e>.035*e.max())[0];z=[[on[0],on[0]]]
    for i in on[1:]:
        if i-z[-1][1]<trou:z[-1][1]=i
        else:z.append([i,i])
    k=max(i for i,(a,b) in enumerate(z) if e[a:b+1].max()>.3*e.max())
    if k==0:return None
    a,b=z[k]
    if k+1<len(z) and z[k+1][0]-b<20 and z[k+1][1]-z[k+1][0]<14:b=z[k+1][1]
    y=y[max(0,a-4)*h:(b+7)*h]*1.;y*=.85/np.abs(y).max();y[-300:]*=np.linspace(1,0,300);y[:100]*=np.linspace(0,1,100);return y
def oreille(d):
    import sherpa_onnx
    f=lambda k:glob.glob(d+'/*'+k)[0];r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f('encoder.int8.onnx'),decoder=f('decoder.int8.onnx'),tokens=f('tokens.txt'))
    def t(y,sr):
        z=np.interp(np.arange(0,len(y),sr/16000),np.arange(len(y)),y).astype(np.float32);z=np.concatenate([np.zeros(6000,np.float32),z,np.zeros(9000,np.float32)]);s=r.create_stream();s.accept_waveform(16000,z);r.decode_stream(s);return re.sub('[^a-z ]','',s.result.text.lower()).strip()
    return t
def mot(v,m,ear):                                                    # the good ones are kept in the temporary folder: running the script again only tries the others
    vu=[];cle=os.path.join(tempfile.gettempdir(),'voix-en-'+m+'.npy')
    if os.path.exists(cle):return np.load(cle),v[0].config.sample_rate,'deja'
    for n in range(4):
        for x in(f'The word is: {m}.',f'I say, "{m}".',f'I say: {m}!',f'The next word is: {m}.',f'Listen to me: {m}.'):
            for l in(1.4,1.2):
                y,sr=brut(v,x,l=l,n=.4+.1*n,w=.45+.1*n);y=fin(y,sr,(10,13,16)[n%3] if m[-1]=='s' or m=='horse' else 10)
                if y is None or not .25<len(y)/sr<1.6:continue
                bien=lambda t:t==m or t in PAREIL.get(m,[])
                t=ear(y,sr);vu.append(t)
                if bien(t) and bien(ear(np.concatenate([y,np.zeros(sr//3,np.float32)])*.6,sr)):np.save(cle,y);return y,sr,(x,l,n)
    raise SystemExit(f'{m} : jamais compris {vu}. Relancer.')
AVEC={'horse':'a horse','owl':'an owl'}                                # too soft at the start or at the end when they are said alone
def net(v,x,m,ear):                                                 # a sentence in which whisper hears the word (the best of 12 is the first one that is right)
    for n in range(12):
        y,sr=son(v,x);t=ear(y,sr)
        if any(re.search(r'\b'+w+r's?\b',t) for w in [m]+PAREIL.get(m,[]) if w!='ow'):return mp3(y,sr)
    print('!!',x,'->',t);return mp3(y,sr)
def mp3(y,sr):return subprocess.run(['ffmpeg','-loglevel','error','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-ar','24000','-b:a','40k','-map_metadata','-1','-f','mp3','-'],input=(y*32767).astype('<i2').tobytes(),stdout=subprocess.PIPE,check=True).stdout
if __name__=='__main__':
    fr,en=mots();out=b'';M={}
    def add(k,b):
        global out
        M[k]=[len(out),len(b)];out+=b
    pos=json.loads(re.search(r'VOIX=(\{.*\})',open(os.path.join(RAC,'labo','voix.js')).read()).group(1));lab=open(os.path.join(RAC,'labo','voix.bin'),'rb').read()
    for i,k in enumerate(fr):
        for a,b in(('f','m'),('fp','p')):
            o,n=pos[b+k];add(a+str(i),lab[o:o+n])
    v=modele(sys.argv[1],1.25)
    for k,x in FR.items():
        for a,b in DIT:x=x.replace(a,b)
        add(k,mp3(*son(v,x)))
    v=modele(sys.argv[2],1.2);ear=oreille(sys.argv[3])
    for k,x in EN.items():add(k,mp3(*son(v,x)))
    for i,(m,p) in enumerate(en):
        pl=m.endswith('s')
        if m in AVEC:add('e'+str(i),net(v,AVEC[m].capitalize()+'.',m,ear))
        else:y,sr,q=mot(v,m,ear);add('e'+str(i),mp3(y,sr))
        add('ep'+str(i),net(v,p,m,ear));add('eq'+str(i),net(v,f"Where {'are' if pl or m=='feet' else 'is'} the {m}?",m,ear))
    open(os.path.join(OUT,'voix.bin'),'wb').write(out)
    open(os.path.join(OUT,'voix.js'),'w').write('// Fait par outils/voix-chocolats.py : [debut, longueur] de chaque phrase dans voix.bin\nwindow.VOIX='+json.dumps(M,separators=(',',':'))+';\n')
    print(len(M),'phrases',len(out))
