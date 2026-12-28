"""Enregistre les mots, les phrases et les consignes du labo (Piper, voix SIWIS, CC BY 4.0).
   pip install piper-tts ; python3 outils/voix-labo.py modele.onnx          (il faut aussi node, pour lire labo/mots.js)
   -> labo/voix.bin (petits mp3 bout a bout) et labo/voix.js (position de chacun, en octets).
   Cles : m1.1.1 le mot, p1.1.1 sa phrase, m1.p.1 une phrase a ecrire dite lentement, p1.p.1 la meme a vitesse normale, et les consignes ci-dessous."""
import json,os,subprocess,sys
import numpy as np
from piper_tts import PiperVoice,SynthesisConfig
ICI=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(ICI,'..','labo')
L={'bonjour':'Bienvenue au labo à squishis !','dort':'Il manque une lettre qui dort !','manque':'Il manque une lettre.','manques':'Il manque des lettres.','dorts':'Il manque des lettres qui dorment !','gigote':'Oh ! Une lettre gigote. Essaie encore !','trop':'Il y a une lettre de trop. Essaie encore !',
'regarde':'Regarde bien le mot. Après, je le cache.','cache':"À toi ! Écris-le sans regarder.",'malaxe':'Malaxe le slaïme !','b1':'Super !','b2':'Excellent !','b3':'Génial !',"b4":"Oui ! C'est ça !",'b5':'Parfait !','b6':'Quel talent !','b7':'Bravo !',
'nouveau':'Un nouveau squishi !','paillettes':'Il devient tout pailleté !','dore':'Waouh ! Un squishi doré !','revient':'Ce mot revient. Tu vas y arriver !','fin':'Niveau terminé. Bravo !','ingredient':'Tu as un nouvel ingrédient pour ton slaïme !',
'boss':'Attention ! Le monstre de slaïme arrive ! Écris bien les mots pour le faire rétrécir.','gagne':"Tu as gagné ! Le monstre est devenu ton ami !",'salle':'Écrase, étire et lance tes squishis !','slime':'Crée ton slaïme !','phrases':'Maintenant, écris des phrases !','decore':'Décore ton labo !','achat':'Super choix !','sous':'Il te manque des pièces. Écris encore des mots !'}
# prononciation : seulement pour la voix
DIT=[('squishi','scouichi'),('slime','slaïme'),('tic-tac','tique-taque')]
def mots():
    js="global.window=global;require(process.argv[1]);console.log(JSON.stringify(Object.values(MOTS).map(m=>[m.id,m.voix||m.mot,m.phrase]).concat(Object.values(PHR).map(m=>[m.id,m.mot,m.mot]))))"
    return json.loads(subprocess.run(['node','-e',js,os.path.abspath(os.path.join(OUT,'mots.js'))],stdout=subprocess.PIPE,check=True).stdout)
def dit(x):
    for a,b in DIT:x=x.replace(a,b)
    return x
if __name__=='__main__':
    for i,m,p in mots():
        L['m'+i]=m if '.p.' in i else m.rstrip(' .')+'.'
        if p:L['p'+i]=p
    v=PiperVoice.load(sys.argv[1]);sr=v.config.sample_rate;out=b'';M={}
    for k,x in L.items():
        cf=SynthesisConfig(length_scale=1.75 if '.p.' in k and k[0]=='m' else 1.45 if k[0]=='m' and k[1:2].isdigit() else 1.25,noise_scale=.4,noise_w_scale=.45)
        y=np.concatenate([np.concatenate([c.audio_float_array,np.zeros(int(sr*.16),np.float32)]) for c in v.synthesize(dit(x),syn_config=cf)])
        e=np.where(np.abs(y)>.012)[0];y=y[max(0,e[0]-500):e[-1]+1500]*1.;y*=.85/np.abs(y).max();y[-300:]*=np.linspace(1,0,300)
        r=subprocess.run(['ffmpeg','-loglevel','error','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-ar','24000','-b:a','40k','-map_metadata','-1','-f','mp3','-'],input=(y*32767).astype('<i2').tobytes(),stdout=subprocess.PIPE,check=True).stdout
        M[k]=[len(out),len(r)];out+=r
    open(os.path.join(OUT,'voix.bin'),'wb').write(out)
    open(os.path.join(OUT,'voix.js'),'w').write('// Fait par outils/voix-labo.py : [debut, longueur] de chaque phrase dans voix.bin\nwindow.VOIX='+json.dumps(M,separators=(',',':'))+';\n')
    print(len(L),'phrases',len(out))
