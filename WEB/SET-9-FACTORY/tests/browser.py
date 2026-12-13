"""Chromium UI QA. All actions through DOM; no gameplay-state injection.
Native file:// is blocked in managed environment, so set_content and a localStorage stand-in are used.
The virtual clock accelerates timers, but executes actual game callbacks.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os
root=Path(__file__).resolve().parents[1]
code=(root/'dist/SET-9_Factory.html').read_text('utf-8')
checks=[]
def check(name,condition=True):
    assert condition,name
    checks.append(name)
def setup(page):
    page.evaluate("""() => {let kv={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>kv[k]??null,setItem:(k,v)=>{kv[k]=String(v)},removeItem:k=>{delete kv[k]}}});}""")
    page.set_content(code,wait_until='load')
    page.wait_for_selector('#missionTitle')
def shot(page,name):page.screenshot(path=str(root/'qa'/name),full_page=True,animations='disabled')
def click(page,id):page.locator('#'+id).click()
def txt(page,id):return page.locator('#'+id).inner_text()
def select_sensor(page,i):page.locator(f'[data-sensor="{i}"]').click()
def collect(page):click(page,'collectU');click(page,'collectT')
def speed4(page):click(page,'speedBtn');click(page,'speedBtn');check('speed 4x', '×4' in txt(page,'speedBtn'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
    errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    setup(page);page.clock.install()
    check('campaign initial',txt(page,'missionTitle')=='Первый конвейер')
    check('no premature run',page.locator('#runBtn').is_disabled())
    shot(page,'01_start.png')
    collect(page);check('U and T collected',page.locator('#sets button').count()==2)
    page.locator('[data-object]').first.click();check('object passport','Объект' in txt(page,'inspector'))
    select_sensor(page,0);check('sensor creates complement set',page.locator('[data-view="sensor"]').count()==2)
    page.locator('[data-view="sensor"][data-neg="1"]').click();check('view complement','¬A' in txt(page,'legend'))
    click(page,'sortBtn');check('first partition',page.locator('[data-gate]').count()==2)
    click(page,'testBtn');check('closed gates fail test','пока ошибается' in txt(page,'testInfo'))
    check('failed test blocks production',page.locator('#runBtn').is_disabled())
    click(page,'autoWire');check('automatic identification',txt(page,'formula')=='A')
    click(page,'testBtn');check('sample passes','Испытание пройдено' in txt(page,'testInfo'))
    shot(page,'02_machine.png')
    speed4(page);click(page,'runBtn');page.clock.run_for(400);click(page,'pauseBtn');before=txt(page,'runProgress');page.clock.run_for(1000);check('pause freezes progress',txt(page,'runProgress')==before)
    click(page,'pauseBtn');page.clock.run_for(200);click(page,'stopBtn');check('stop production','ОСТАНОВЛЕНО' in txt(page,'prodStatus'))
    click(page,'runBtn');page.clock.run_for(4500);check('contract 1 two batches',page.locator('#nextBtn').is_visible());check('first reward',txt(page,'credits')=='◆ 14');shot(page,'03_first_contract.png')
    click(page,'nextBtn');collect(page);select_sensor(page,0);click(page,'sortBtn');check('mixed groups diagnosed','Недостаточно информации' in txt(page,'analysis'));check('no automatic wiring for conflict',page.locator('#autoWire').is_disabled());shot(page,'04_insufficient.png')
    select_sensor(page,1);check('sensor B purchased',txt(page,'credits')=='◆ 11');click(page,'sortBtn');check('four outputs',page.locator('[data-gate]').count()==4)
    click(page,'truthBtn');check('all 16 operations',page.locator('[data-truth]').count()==16);page.locator('[data-truth="6"]').click();check('XOR name','Симметрическая разность' in txt(page,'operationName'));click(page,'saveMachine');click(page,'compareBtn');check('same machine equivalence','эквивалентны' in txt(page,'comparison'))
    click(page,'autoWire');click(page,'compareBtn');check('different machines counterexample','контрпример' in txt(page,'comparison'));check('intersection identified',txt(page,'formula')=='A ∩ B');click(page,'testBtn');speed4(page);click(page,'runBtn');page.clock.run_for(4500);check('contract 2 completed',page.locator('#nextBtn').is_visible());shot(page,'05_intersection.png')
    for id,k,formula in [(3,2,'A ∪ B'),(4,2,'A ∖ B'),(5,2,'A △ B'),(6,3,None),(7,3,None),(8,4,None)]:
        click(page,'nextBtn');collect(page)
        for i in range(k):
            if i==k-1 and id in (6,8):
                click(page,'sortBtn');check(f'contract {id} needs new feature','Недостаточно информации' in txt(page,'analysis'))
            select_sensor(page,i)
        click(page,'sortBtn');check(f'contract {id} partition',page.locator('[data-gate]').count()==1<<k)
        click(page,'autoWire');
        if formula:check(f'contract {id} operation named',txt(page,'formula')==formula)
        click(page,'testBtn');check(f'contract {id} sample pass','Испытание пройдено' in txt(page,'testInfo'))
        if id==5:shot(page,'06_xor.png')
        if id==8:shot(page,'07_four_sensors.png')
        speed4(page);click(page,'runBtn');page.clock.run_for(4500);check(f'contract {id} completed',page.locator('#nextBtn').is_visible())
    click(page,'nextBtn');collect(page)
    for i in range(3):select_sensor(page,i)
    click(page,'sortBtn');check('impossibility witness','Точная машина на них невозможна' in txt(page,'analysis'));check('audit button available',page.locator('#auditBtn').is_visible());check('production blocked for audit',page.locator('#runBtn').is_disabled());shot(page,'08_audit.png');click(page,'auditBtn');check('audit completed','Акт принят' in txt(page,'result'));shot(page,'09_complete.png')
    click(page,'nextBtn');check('free lab unlocked',txt(page,'missionTitle')=='Свободная лаборатория');collect(page)
    select_sensor(page,0);select_sensor(page,1);click(page,'sortBtn');click(page,'openGates');check('lab arbitrary machine U',txt(page,'formula')=='U');click(page,'saveMachine');click(page,'closeGates');click(page,'compareBtn');check('lab comparison','Различий: 8' in txt(page,'comparison'))
    old=page.locator('[data-view="T"]').inner_text();page.locator('[data-object]').first.click();check('lab changes target membership',page.locator('[data-view="T"]').inner_text()!=old)
    click(page,'journalBtn');check('journal records completion','9 / 9' in txt(page,'modalBody'));click(page,'modalClose');stored=page.evaluate("JSON.parse(localStorage.getItem('set9.factory.v02'))");check('progress stored',len(stored['completed'])==9 and stored['unlocked']==9);check('journal audit witness',any(x['event']=='impossibility_witness' for x in stored['log']))
    page.set_content(code,wait_until='load');check('reload restores campaign',page.locator('[data-level="9"]').is_enabled());check('reload preserves credits',txt(page,'credits')=='◆ '+str(stored['credits']));
    click(page,'resetBtn');click(page,'confirmReset');check('reset scoped to campaign',txt(page,'credits')=='◆ 8' and txt(page,'missionTitle')=='Первый конвейер');check('no JS page errors',not errors)
    mobile=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1)
    mobile.on('pageerror',lambda e:errors.append(str(e)));setup(mobile);mobile.locator('#collectU').tap();mobile.locator('#collectT').tap();mobile.locator('[data-sensor="0"]').tap();mobile.locator('#sortBtn').tap();mobile.locator('#autoWire').tap();mobile.locator('#testBtn').tap();check('touch sample test','Испытание пройдено' in txt(mobile,'testInfo'));check('mobile no horizontal overflow',mobile.evaluate('document.documentElement.scrollWidth <= window.innerWidth+1'));shot(mobile,'10_mobile.png');check('no JS errors including mobile',not errors)
    browser.close()
result={'status':'PASS','checks':len(checks),'details':checks,'page_errors':errors,'method':'real UI clicks/taps, Chromium set_content, virtual clock for production timers, localStorage stand-in'}
(root/'qa/browser-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n','utf-8');print(json.dumps(result,ensure_ascii=False,indent=2))
