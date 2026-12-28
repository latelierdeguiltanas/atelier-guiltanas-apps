"""Collecte des métadonnées du flux d'emploi officiel CEA, sans donnée privée."""
import datetime, hashlib, json, pathlib, sys, urllib.request, xml.etree.ElementTree as ET
from urllib.parse import urlsplit
ROOT=pathlib.Path(__file__).resolve().parents[1]
URL='https://www.emploi.cea.fr/handlers/offerRss.ashx?Rss_Region=2156&lcid=1036'
def parse_feed(raw, now):
    root=ET.fromstring(raw); offers=[]
    for item in root.findall('.//item'):
        url=(item.findtext('link') or '').strip(); title=(item.findtext('title') or '').strip()
        if not title or urlsplit(url).hostname!='www.emploi.cea.fr' or urlsplit(url).scheme!='https': continue
        cats=[x.text or '' for x in item.findall('category')]
        offers.append({'id':'cea-'+hashlib.sha256(url.encode()).hexdigest()[:16], 'title':title, 'company':'CEA', 'source':'CEA — flux officiel PACA', 'url':url, 'location':cats[2] if len(cats)>2 else '', 'contract':cats[1] if len(cats)>1 else '', 'domain':cats[0] if cats else '', 'published':item.findtext('pubDate') or '', 'lastSeen':now, 'firstSeen':now})
    if not offers: raise ValueError('Flux sans offre exploitable ; résultats précédents conservés.')
    return offers

def collect():
    out=ROOT/'offres.json'; previous=json.loads(out.read_text()) if out.exists() else {'offers':[]}
    now=datetime.datetime.now(datetime.timezone.utc).isoformat(); status='ok'; message='Dernières offres du RSS PACA ; ce flux ne couvre pas tout le stock.'
    try:
        req=urllib.request.Request(URL,headers={'User-Agent':'EmploiPersonalFeed/1.0 (public RSS reader)'})
        with urllib.request.urlopen(req,timeout=30) as r: raw=r.read(3_000_000)
        fresh=parse_feed(raw,now); merged={o['id']:o for o in previous.get('offers',[])}
        for o in fresh:
            if o['id'] in merged:o['firstSeen']=merged[o['id']].get('firstSeen',now)
            merged[o['id']]=o
        # 90 jours de collecte, avec visibilité sur la dernière présence dans le flux.
        cutoff=(datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(days=90)).isoformat()
        offers=sorted([o for o in merged.values() if o.get('lastSeen','')>=cutoff],key=lambda o:o.get('lastSeen',''),reverse=True)[:500]
        updated=now
    except Exception as e:
        status='indisponible';message='Collecte échouée ; dernière copie conservée. '+type(e).__name__;offers=previous.get('offers',[]);updated=previous.get('updated')
    data={'updated':updated,'attempted':now,'scope':'Dernières offres CEA PACA, accumulées sur 90 jours. Aucun filtre de métier. Une annonce peut être expirée.','sources':[{'name':'CEA PACA','url':URL,'status':status,'message':message},{'name':'ITER, F4E et autres employeurs','status':'Portails directs uniquement','message':'Aucun flux automatisé configuré. Consulter les liens Employeurs.'}],'offers':offers}
    out.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'status':status,'offers':len(offers),'updated':updated}))
    if status!='ok':sys.exit(1)
if __name__=='__main__':collect()
