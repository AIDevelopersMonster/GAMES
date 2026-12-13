from pathlib import Path
r=Path(__file__).resolve().parent
s=(r/'src/template.html').read_text('utf-8')
for marker,file in [('/*__CORE__*/','core.js'),('/*__UI__*/','ui.js')]:
    assert s.count(marker)==1
    code=(r/'src'/file).read_text('utf-8')
    assert '</script' not in code.lower()
    s=s.replace(marker,code)
(r/'index.html').write_text(s,encoding='utf-8',newline='\n')
