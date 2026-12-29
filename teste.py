from pathlib import Path
from playwright.sync_api import sync_playwright
import os

root = Path(__file__).resolve().parent
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page(viewport=dict(width=360, height=780))
    p.set_default_timeout(3000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto((root/'index.html').as_uri())
    ev = p.evaluate
    click = p.click
    assert p.is_visible('#extra') and not p.is_visible('#resultado')
    click('#aplicar')
    assert p.is_visible('#form') and p.inner_text('#erro')
    for k,v in dict(idade='25',altura='1,75',peso='70').items():
        p.fill('#'+k,v)
    p.select_option('#sexo','M')
    for k,v in [('idade','13'),('idade','91'),('peso','0'),('altura','abc'),('tempo','29'),('tempo','120.5')]:
        old = p.input_value('#'+k)
        p.fill('#'+k,v)
        click('#aplicar')
        assert p.is_visible('#form') and p.inner_text('#erro'), k
        p.fill('#'+k,old)
    click('#guardar')
    click('#aplicar')
    assert ev('perfil.h===175 && document.body.scrollWidth<=360')
    click('#verHistorico')
    assert 'Histórico vazio' in p.inner_text('#media')
    p.keyboard.press('Escape')
    click('#btFood')
    assert p.is_visible('#info') and 'NaN' not in p.inner_text('#info')
    click('#editar')
    click('#limparPerfil')
    click('#cancelarPerfil')
    assert p.input_value('#peso')=='70'
    click('#limparPerfil')
    click('#confirmarPerfil')
    assert p.input_value('#peso')==''
    click('#cancelarEdicao')
    assert p.is_visible('#info')
    click('#editar')
    p.fill('#peso','82')
    click('#aplicar')
    assert ev('perfil.peso===82')
    click('#btTreino')
    click('#tema')
    click('#lista details:has(.registro) summary')
    click('.registro button')
    assert ev('historico[0].registros.length===1')
    click('.item input[type=checkbox]')
    click('#finalizarSessao') # confirmação recusada automaticamente
    assert ev('!historico[0].arquivado')
    p.reload()
    assert ev('perfil.peso===82 && feitos.size===1')
    ev("document.querySelectorAll('.item input[type=checkbox]:not(:checked)').forEach(e=>e.click())")
    assert p.is_visible('#cardioCheck')
    click('#finalizarSessao')
    assert ev('!historico[0].arquivado')
    click('#cardioCheck')
    click('#finalizarSessao')
    p.reload()
    click('#verHistorico')
    assert p.is_visible('.cal-completo') and '7 exercício(s)' in p.inner_text('.cal-sessao')
    assert '7/7' in p.inner_text('.cal-sessao')
    click('[aria-label="Mês anterior"]')
    click('[aria-label="Próximo mês"]')
    p.keyboard.press('Escape')
    click('.item input[type=checkbox]')
    p.once('dialog',lambda d:d.accept())
    click('#finalizarSessao')
    click('#verHistorico')
    assert p.is_visible('.cal-incompleto') and p.locator('.cal-sessao').count()==2
    p.once('dialog',lambda d:d.accept())
    click('#apagarDia')
    p.reload()
    assert ev('historico.length===0 && perfil.peso===82')
    assert ev("statusDia([{id:'a',arquivado:true,feito:true}])==='incerto'")
    p.set_viewport_size(dict(width=1366,height=768))
    click('.item input[type=checkbox]')
    click('#editar')
    p.select_option('#modalidade','cal')
    click('#aplicar')
    assert ev('historico[0].arquivado && !historico[0].sessaoCompleta')
    ev("window.print=()=>{};$('print').click()")
    assert 'RITMO' in p.inner_text('#papel')
    assert ev("""async()=>{for(const k of Object.keys(D.ex)){
      if(!imagens[k]?.frames?.length)return false;
      for(const src of imagens[k].frames){
       const img=new Image();img.src=src;await img.decode()
      }
    }return true}""")
    click('.acoesEx button')
    assert p.is_visible('#media img')
    p.keyboard.press('Escape')
    click('#tabs button:nth-child(2)')
    click('#tabs button:first-child')
    click('.trocar')
    if p.locator('.choices button').count():
        click('.choices button')
        item = ev('agenda[0].itens[0][0]')
        p.reload()
        assert ev('agenda[0].itens[0][0]')==item
    else:
        p.keyboard.press('Escape')
    p.once('dialog',lambda d:d.accept())
    click('#apagar')
    p.wait_for_selector('#form')
    assert ev('!localStorage.getItem(CHAVE)')
    ev("""() => {Storage.prototype.setItem=()=>{throw Error('quota')};
      for(const [k,v] of Object.entries({idade:30,peso:75,altura:175,sexo:'M'}))$(k).value=v;
      $('guardar').checked=true;$('aplicar').click()}""")
    assert p.is_visible('#avisoLocal')
    p.reload()
    total, failed, sample = ev((root/'matrix.js').read_text())
    assert total==7200 and not failed, sample
    assert not errors, errors
    print('Fluxos aprovados e',total,'combinações verificadas.')
    preview = b.new_page()
    preview.on('pageerror', lambda e: errors.append(str(e)))
    preview.set_content('<iframe sandbox="allow-scripts" width="390" height="800"></iframe>')
    preview.locator('iframe').evaluate('(el, html) => el.srcdoc = html', (root/'index.html').read_text())
    frame = preview.frame_locator('iframe')
    for k,v in dict(idade='30',altura='1,75',peso='75,5').items():
        frame.locator('#'+k).fill(v)
    frame.locator('#sexo').select_option('M')
    frame.locator('#guardar').check()
    frame.locator('#aplicar').click()
    frame.locator('#resultado .item').first.wait_for(state='visible')
    assert frame.locator('#avisoLocal').is_visible()
    frame.locator('#editar').click()
    frame.locator('#peso').press('Enter')
    frame.locator('#resultado .item').first.wait_for(state='visible')
    assert not errors, errors
    print('Prévia restrita aprovada.')
    b.close()
