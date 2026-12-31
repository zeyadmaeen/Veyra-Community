const sites={
 Wikipedia:{home:'https://en.wikipedia.org/wiki/Main_Page',input:'input[name=search]',links:'.mw-search-result-heading a',path:/^\/wiki\/[^:]+$/,body:'#mw-content-text p'},
 GitHub:{home:'https://github.com/search?type=repositories&q=',input:'input#query-builder-test',links:'[data-testid="results-list"] h3 a',path:/^\/[\w.-]+\/[\w.-]+\/?$/,body:'article p'}
}
async function navigate({source,topic},progress=()=>{}){
 const site=sites[source]
 if(!Object.hasOwn(sites,source))throw Error('Unknown source')
 const browser=await require('playwright-core').chromium.launch({channel:'chrome',chromiumSandbox:true})
 try{
 const page=await browser.newPage()
 page.setDefaultTimeout(9000)
 const origin=new URL(site.home).origin
 await page.route('**/*',r=>{
 const req=r.request()
 if(req.isNavigationRequest()&&new URL(req.url()).origin!==origin||['image','font','media'].includes(req.resourceType()))return r.abort()
 return r.continue()
 })
 const go=url=>page.goto(url,{waitUntil:'domcontentloaded',timeout:18000})
 progress('Searching '+source+' in Chrome…')
 const github=source==='GitHub'
 await go(github?site.home+encodeURIComponent(topic):site.home)
 if(!github){
 const field=page.locator(site.input).first()
 await field.fill(topic)
 await field.press('Enter')
 await page.waitForURL(url=>url.href!==site.home,{waitUntil:'domcontentloaded'})
 }
 const valid=url=>url.origin===origin&&site.path.test(url.pathname)
 const direct=!github&&valid(new URL(page.url()))
 let urls=[page.url()]
 if(!direct){
 const links=page.locator(site.links)
 await links.first().waitFor()
 urls=[...new Set(await links.evaluateAll(nodes=>nodes.map(a=>a.href)))].filter(u=>valid(new URL(u))).slice(0,3)
 }
 const records=[]
 for(const url of urls){
 progress('Reading page '+(records.length+1)+' of '+urls.length+'…')
 if(!direct)await go(url)
 if(!valid(new URL(page.url())))continue
 const title=github?new URL(page.url()).pathname.slice(1):await page.locator('h1').first().innerText()
 const paragraphs=await page.locator(site.body).allTextContents()
 const desc=paragraphs.map(p=>p.replace(/\s+/g,' ').trim()).find(p=>p.length>60)||await page.locator('meta[name=description]').first().getAttribute('content',{timeout:1500}).catch(()=>'')
 if(desc)records.push([title.slice(0,150),desc.slice(0,480),page.url()])
 }
 if(!records.length)throw Error('No readable results')
 return records
 }finally{await browser.close()}
}
module.exports={navigate}


