from pathlib import Path
import shutil, datetime, json, hashlib

root = Path(__file__).resolve().parent.parent
backup = root/'.work'/('gift-cabinet-backup-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S'))
backup.mkdir()
for name in ['index.html','site-directory.js','sitemap.xml','egor-zhgun.html','asset-manifest.json']:
    shutil.copy2(root/name, backup/name)
p=root/'index.html';s=p.read_text(encoding='utf8')
assert 'id="gift-cabinet"' not in s
s=s.replace('</head>','<link rel="stylesheet" href="gift-cabinet.css">\n</head>',1)
s=s.replace('<a href="egor-zhgun.html">Art &amp; attribution</a>','<a href="gift-cabinet.html">The Gift Cabinet <small>Gifts, skins &amp; the stories behind them</small></a><a href="egor-zhgun.html">Art &amp; attribution</a>',1)
block='''<section class="gc gc-invitation" id="gift-cabinet" aria-labelledby="gift-cabinet-heading" data-water-static><div class="gc-shell">
<div class="gc-invite-top"><p class="gc-kicker">The Gift Cabinet / An EGOR World exhibition</p><span class="gc-pill">18 little discoveries</span></div>
<div class="gc-invite-grid"><div class="gc-invite-copy"><h2 class="gc-display" id="gift-cabinet-heading">Small gifts<br><em>Big personalities</em></h2><p>Meet Plush Pepe, take a ride with Low Rider, and look behind the sketches. A cabinet of Telegram gift art, skins and stories from Egor Zhgun’s channel.</p><div class="gc-actions"><a class="gc-button" href="gift-cabinet.html">Explore the cabinet <span aria-hidden="true">↗</span></a><a class="gc-link" href="gift-cabinet.html#plush-pepe">Start with Pepe <span aria-hidden="true">→</span></a></div><div class="gc-invite-notes"><span>10 gift families</span><span>3 collaborations</span><span>5 studio stories</span></div></div>
<a class="gc-invite-art" href="gift-cabinet.html#plush-pepe" aria-label="Explore Plush Pepe in the Gift Cabinet"><span class="gc-invite-stamp"><b>50</b>skins credited</span><img src="assets/gift-cabinet/plush-pepe.jpg" alt="Golden Plush Pepe from the artist’s channel" width="480" height="320" loading="lazy" decoding="async"><div class="gc-invite-caption"><strong>Plush Pepe</strong><span>Meet the little icon ↗</span></div></a></div></div></section>
'''
needle='<section class="sticker-desk"';assert needle in s
s=s.replace(needle,block+needle,1);p.write_text(s,encoding='utf8')
p=root/'site-directory.js';s=p.read_text(encoding='utf8');needle="['egor-zhgun.html', 'Artist & attribution']";assert needle in s
s=s.replace(needle,"['gift-cabinet.html', 'The Gift Cabinet / Telegram art'], "+needle,1);p.write_text(s,encoding='utf8')
p=root/'sitemap.xml';s=p.read_text(encoding='utf8').replace('</urlset>','  <url><loc>https://www.egorverse.xyz/gift-cabinet.html</loc></url>\n</urlset>');p.write_text(s,encoding='utf8')
p=root/'egor-zhgun.html';s=p.read_text(encoding='utf8').replace('<section id="boundaries">','<section id="gift-art"><p class="label">Telegram gifts and studio stories</p><h2>Inside the Gift Cabinet</h2><p>Explore Plush Pepe, Signet Ring, Low Rider and the artist’s contributions to other gift families. The exhibit distinguishes base gifts, skins, collaborations and unreleased concepts, with direct links to the public channel posts.</p><p><a href="gift-cabinet.html">Explore the Gift Cabinet ↗</a></p></section>\n<section id="boundaries">');p.write_text(s,encoding='utf8')
p=root/'asset-manifest.json';data=json.loads(p.read_text(encoding='utf8'))
for f in (root/'assets/gift-cabinet').glob('*'):data['assets'][f.relative_to(root).as_posix()]=hashlib.sha256(f.read_bytes()).hexdigest()
p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Home, directory, attribution, sitemap and asset cache updated')
