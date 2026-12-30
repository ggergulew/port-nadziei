// Skleja dist-single w jeden plik dist-single/port-nadziei.html
import { readFileSync, writeFileSync } from 'node:fs';
const D = 'dist-single/'; let h = readFileSync(D + 'index.html', 'utf8'); const m = h.match(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/); let js = readFileSync(D + m[1], 'utf8').replace(/<\/script/g, '<\\/script').replace(/<!--/g, '<\\!--').replace(/\n\/\/# sourceMappingURL.*/, '');
h = h.replace(m[0], ''); const i = h.indexOf('</body>'); h = h.slice(0, i) + '<script type="module">' + js + '</script>' + h.slice(i);
h = h.replace('</title>', '</title>\n    <meta name="claude:search" content="Port Nadziei: gra strategiczna w pierwszej osobie w duchu klasycznych strategii kolonialnych z lat 90. Gubernator kolonii z 1607 roku przesuwa pionki po mapie na stole, podpisuje manifesty na molo, targuje się w namiocie i strzela z działa w forcie. Działa myszą, a w goglach VR kontrolerami lub dłońmi." />');
writeFileSync(D + 'port-nadziei.html', h); console.log((h.length / 1e6).toFixed(1) + ' MB');
