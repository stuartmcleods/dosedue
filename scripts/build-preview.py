"""Bundle the Expo web export (dist/) into one self-contained preview.html.

Usage: npx expo export --platform web && python3 scripts/build-preview.py
"""
import re, sys

out = sys.argv[1] if len(sys.argv) > 1 else 'preview.html'
html = open('dist/index.html').read()
srcs = re.findall(r'<script src="([^"]+)" defer></script>', html)
html = re.sub(r'<script src="[^"]+" defer></script>', '', html)
html = html.replace('<link rel="icon" href="/favicon.ico"/>', '')
html = html.replace('<title>DoseDue</title>', '<title>DoseDue</title>\n<meta name="claude:search" content="A clickable web preview of DoseDue, a mobile dose tracker app for GLP-1 jabs and tablets, TRT and peptides. You log doses, see what is due today, rotate injection sites, track weight and stock, and view an estimated level chart. Calm green phone-app layout with bottom tabs, like a medication reminder app.">')
# When hosted under an unknown path, start the router at "/"
pre = '<script>try{if(!/^\\/(history|progress|meds|settings|weight|log|paywall|onboarding|med\\/.*)?$/.test(location.pathname)){history.replaceState(null,"","/")}}catch(e){}</script>'
body = ''.join('<script>' + open('dist' + s).read().replace('</script', '<\\/script') + '</script>' for s in srcs)
open(out, 'w').write(html.replace('</body>', pre + body + '</body>'))
print('wrote', out)
