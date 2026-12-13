from pathlib import Path
root=Path(__file__).resolve().parent
s=(root/'src/template.html').read_text('utf-8')
for token,filename in [('/*__CORE__*/','core.js'),('/*__UI__*/','ui.js')]:
    assert s.count(token)==1
    code=(root/'src'/filename).read_text('utf-8')
    assert '</script' not in code.lower()
    s=s.replace(token,code)
(root/'dist').mkdir(exist_ok=True)
(root/'dist/SET-9_Factory.html').write_text(s,encoding='utf-8',newline='\n')
