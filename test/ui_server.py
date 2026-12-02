import asyncio, sys
from playwright.async_api import async_playwright
URL = sys.argv[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(http_credentials={'username':'inspector','password':'s3cret'}, viewport={'width':1280,'height':900})
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL + '/#hotels'); await pg.wait_for_timeout(1200)
        print('conn:', await pg.inner_text('#conn'))
        if sys.argv[2] == 'seed':
            await pg.click('text=Register hotel'); await pg.fill('input[name=name]','Bishoftu Lake Resort'); await pg.fill('input[name=rooms]','40'); await pg.fill('input[name=floors]','4'); await pg.select_option('select[name=currentStar]','2')
            await pg.click('text=Save hotel'); await pg.wait_for_timeout(500); await pg.click('text=Back to register'); await pg.wait_for_timeout(300)
            await pg.click('tr:has-text("Bishoftu Lake") >> button.em'); await pg.wait_for_timeout(600)
            for r in ['m_statutory','m_hygiene']: await pg.click(f'button.y[data-mand={r}]'); await pg.wait_for_timeout(150)
            await pg.click('[data-cat=ext]'); await pg.wait_for_timeout(300)
            await pg.click('input[name="r_ext.bld_0"][value="0"]'); await pg.wait_for_timeout(600)
        await pg.goto(URL + '/#hotels'); await pg.wait_for_timeout(1200)
        print('rows:', [t.split('\n')[0] for t in await pg.locator('tbody tr').all_inner_texts()])
        await pg.goto(URL + '/#standard'); await pg.wait_for_timeout(800)
        print('backup link present:', await pg.locator('a[href="api/export"]').count())
        await pg.screenshot(path='/tmp/srv_std.png')
        print('ERR', errs); await b.close()
asyncio.run(main())
