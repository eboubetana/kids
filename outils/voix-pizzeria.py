"""Enregistre toutes les phrases de la pizzeria (Piper, voix SIWIS, CC BY 4.0).
   pip install piper-tts ; python3 outils/voix-pizzeria.py modele.onnx
   -> pizzeria/voix.bin (petits mp3 bout a bout) et pizzeria/voix.js (position de chacun, en octets)."""
import json,os,subprocess,sys,wave
import numpy as np
from piper_tts import PiperVoice,SynthesisConfig
ICI=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(ICI,'..','pizzeria')
# cle: (avec "des", sans "de", nom seul, se compte ?)
G={'tomate':("des tomates cerises","pas de tomates cerises","tomates cerises",1),'olive':("des olives","pas d'olives","olives",1),'champi':("des champignons","pas de champignons","champignons",1),
'poivron':("des poivrons","pas de poivrons","poivrons",1),'mais':("du maïs","pas de maïs","maïs",0),'oignon':("des oignons","pas d'oignons","oignons",1),'ananas':("de l'ananas","pas d'ananas","ananas",0),
'basilic':("du basilic","pas de basilic","basilic",0),'poulet':("du poulet","pas de poulet","poulet",0),'crevette':("des crevettes","pas de crevettes","crevettes",1),'oeuf':("des œufs","pas d'œufs","œufs",1),
'bulle':("des bulles de slaïme","pas de bulles de slaïme","bulles de slaïme",1),'etoile':("des étoiles magiques","pas d'étoiles magiques","étoiles magiques",1)}
N={3:'trois',4:'quatre',5:'cinq',6:'six'}
L={}
for k,(d,p,x,c) in G.items():
    L['d-'+k]=d+',';L['e-'+k]='et '+d+'.';L['p-'+k]=p+' !';L['mp-'+k]='mais '+p+'.';L['x-'+k]=x+'.'
    if c:
        for n,w in N.items():L[f'{n}-{k}']=f'{w} {x},';L[f'e{n}-{k}']=f'et {w} {x}.'
for i,s in {'tomate':'une pizza à la sauce tomate','creme':'une pizza à la crème','slime':'la pizza slaïme'}.items():
    L['b1-'+i]=f'Bonjour ! Je voudrais {s}, avec,';L['b2-'+i]=f"Bonjour chef ! Pour moi, {s}, s'il vous plaît, avec,"
for i in range(1,51):L[f'num{i}']=f'{i}.'
L.update({'plus':'plusse,','moins':'moins,','moitie':'la moitié de,','double':'le double de,','m1':'Une moitié avec','m2':"et l'autre moitié avec",
'sansf':"Et sans fromage, s'il vous plaît.",'c4':'Coupez-la en quatre parts.','c6':'Coupez-la en six parts.','c8':'Coupez-la en huit parts.',
'coute':'La pizza coûte','donne':'Je vous donne','dollars':'dollars.','rendre':'Combien devez-vous me rendre ?',
'manque':'Merci ! Mais il manque','veuxpas':'Oh ! Je ne veux','compte':'Comptez encore les',
's-tomate':'Je voulais la sauce tomate !','s-creme':'Je voulais de la crème !','s-slime':'Je voulais la sauce slaïme !',
'f-oui':'Il manque le fromage !','f-slime':'Je voulais du fromage slaïme !','f-moz':'Je voulais du fromage normal !','f-non':'Je ne veux pas de fromage !',
'k4':'Je voulais quatre parts !','k6':'Je voulais six parts !','k8':'Je voulais huit parts !','cote':'Je voulais une garniture de chaque côté !','monnaie':"Ce n'est pas la bonne monnaie. Comptez encore !",
'y1':"Miam ! C'est délicieux !",'y2':'Merci, chef !','y3':"C'est la meilleure pizza du monde !",'y4':'Oh ! Que c\'est bon !','y5':'Bravo, chef ! Je reviendrai demain !',
'z1':'Oh là là ! Je suis tout vert !','z2':'Boïngue ! Boïngue ! Je rebondis !','z3':'Au secours ! Je flotte !','merci':'Merci ! Le compte est bon.',
'go':'Bienvenue à la Pizzeria Slaïme !','habille':'Habille ta chef !','t-pate':'Étale la pâte avec le rouleau.','t-sauce':'Choisis la sauce, puis étale-la.','t-fromage':'Choisis le fromage, puis fais-le tomber en pluie.',
't-garni':'Glisse les ingrédients sur la pizza.','t-four':'Sors la pizza quand elle est bien dorée.','t-coupe':'Choisis le nombre de parts, puis coupe la pizza.','t-moins':"Pour enlever un ingrédient, glisse-le hors de la pizza.",
'tot':'Encore un petit peu !','brule':'Oupse ! Ça fume ! Souffle dessus.','dore':'Elle est parfaite !',
'j4':'À partir de maintenant, les clients parlent. Écoute bien leur commande !','j7':'À partir de maintenant, les clients écrivent leur commande. Lis bien !','j10':'À partir de maintenant, il y a des calculs dans les commandes !',
'fin':'La journée est terminée. Bravo !','sticker':'Un nouvel autocollant !','rare':'Oh ! Un client très rare !','achat':'Super choix !','sous':"Il te manque des pièces. Prépare encore des pizzas !"})
if __name__=='__main__':
    v=PiperVoice.load(sys.argv[1]);sr=v.config.sample_rate;out=b'';M={}
    for k,x in L.items():
        court=len(x)<30 and not x.endswith(('avec','!'))   # les mots courts, plus lentement
        cf=SynthesisConfig(length_scale=1.42 if court else 1.2,noise_scale=.45,noise_w_scale=.5)
        y=np.concatenate([np.concatenate([c.audio_float_array,np.zeros(int(sr*.16),np.float32)]) for c in v.synthesize(x,syn_config=cf)])
        e=np.where(np.abs(y)>.012)[0];y=y[max(0,e[0]-500):e[-1]+1500]*1.;y*=.85/np.abs(y).max();y[-300:]*=np.linspace(1,0,300)
        r=subprocess.run(['ffmpeg','-loglevel','error','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-ar','24000','-b:a','40k','-map_metadata','-1','-f','mp3','-'],input=(y*32767).astype('<i2').tobytes(),stdout=subprocess.PIPE,check=True).stdout
        M[k]=[len(out),len(r)];out+=r
    open(os.path.join(OUT,'voix.bin'),'wb').write(out)
    open(os.path.join(OUT,'voix.js'),'w').write('// Fait par outils/voix-pizzeria.py : [debut, longueur] de chaque phrase dans voix.bin\nwindow.VOIX='+json.dumps(M,separators=(',',':'))+';\n')
    print(len(L),'phrases',len(out))
