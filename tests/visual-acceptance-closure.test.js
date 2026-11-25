const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const {chromium} = require('playwright');
const {assembleHtml} = require('./browser/harness/assemble-html');
// Synthetic, read-only local acceptance. Never submits forms or contacts Apps Script.
(async () => {
 const html=assembleHtml(), server=http.createServer((q,r)=>r.end(html));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const results=[], errors=[];
 const test=async(id,name,fn)=>{try{const evidence=await fn();results.push({id,name,status:'PASS',evidence});}catch(e){results.push({id,name,status:'FAIL',error:e.message});}};
 try {
 const page=await browser.newPage(); page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${server.address().port}/`);
 const settle=()=>page.waitForTimeout(350);
 const show=async(tab)=>{await page.evaluate(t=>{showPage('products');setProductsTab(t);},tab);await settle();};
 const css=(s,keys)=>page.locator(s).first().evaluate((e,keys)=>{const c=getComputedStyle(e);return Object.fromEntries(keys.map(k=>[k,c[k]]));},keys);
 const geometry=s=>page.locator(s).evaluate(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {width:r.width,height:r.height,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,overflowX:c.overflowX,overflowY:c.overflowY};});
 const fit=async s=>{const g=await geometry(s);assert(g.width>0);assert(g.scrollWidth<=g.clientWidth+1,JSON.stringify(g));return g;};
 const controlKeys=['height','padding','borderRadius','fontSize','fontWeight','lineHeight'];
 const tabKeys=['height','padding','gap','alignItems','borderRadius'];
 const filterParity=async(s,reference)=>{const c=await css(s,controlKeys);for(const key of ['height','padding','borderRadius','fontSize','fontWeight'])assert.equal(c[key],reference[key],s+' '+key);return c;};
 const seed=()=>page.evaluate(()=>{
 productsReadModel=Array.from({length:46},(_,i)=>({ID_Prod:String(i),Produk:'Product '+i,Kategori:'Coffee',Kind:'Drink',IsActive:true,recipeComponents:{Cold:Array.from({length:30},(_,j)=>({ingredientName:'Cold component '+j,UsageQty:2,BaseUOM:'g'})),Hot:Array.from({length:30},(_,j)=>({ingredientName:'Hot component '+j,UsageQty:3,BaseUOM:'g'}))}}));renderProductsList();
 inventoryItemsReadModel=Array.from({length:46},(_,i)=>({ItemID:String(i),ItemName:'Inventory '+i,BaseUOM:'g'}));renderInventoryItemsList();
 productProfitabilityDataCache=Array.from({length:46},(_,i)=>({productId:String(i),productName:'Product '+i,category:i%2?'Coffee':'Tea',type:i%2?'Hot':'Cold',revenue:200,cogs:80,grossProfit:120,grossMargin:60,units:2,comparisonRevenue:100,comparisonGrossProfit:50}));productProfitabilityPageState.filter={category:'',type:'',search:''};setProductsTabProfitabilityPageSize(10);updateProductProfitabilityKpis();
 });
 for(const width of [1536,820,390,375]) {
 await page.setViewportSize({width,height:960});await settle();
 await page.evaluate(()=>{closeTransactionEntry();showPage('dashboard');});await settle();
 const referenceTabs=await css('#dashboardTabList',tabKeys);
 // Dashboard custom selects intentionally use 12px (approved Dashboard filter
 // typography). Native form controls keep the global 16px reference, so the
 // parity baseline is a native select — equality is still asserted strictly
 // across every Transactions/Products/Dashboard-native filter.
 const referenceFilter=await css('#cogsRecipeKind',controlKeys);
 const referenceTab=await css('#dashboardTabOverview',controlKeys);
 const referenceKpi={card:await css('#dashboardPanelOverview .hf-kpi-card',['display','padding','borderRadius','gridTemplateRows']),icon:await css('#dashboardPanelOverview .hf-kpi-icon',controlKeys),value:await css('#dashboardPanelOverview .overview-kpi-value',['fontSize','fontWeight','lineHeight'])};
 await page.evaluate(()=>showPage('transactions'));await settle();
 await test('T01',`tabs ${width}`,async()=>{assert.deepEqual(await css('#transactionsTabList',tabKeys),referenceTabs);assert.deepEqual(await css('#transactionsTabRecent',controlKeys),referenceTab);return await fit('#transactionsTabList');});
 for(const [id,s] of [['T02','#transactionsIsActive'],['T03','#transactionsPageSizeFooter']]) await test(id,`filter ${width}`,async()=>{return await filterParity(s,referenceFilter);});
 await page.evaluate(()=>openTransactionEntry());await settle();
 await page.evaluate(()=>setTransactionEntryType('SALES'));await settle();
 const sales=await css('#salesEntryQty',controlKeys);
 await page.evaluate(()=>setTransactionEntryType('PURCHASE'));await settle();
 await test('T04',`rendered quantity ${width}`,async()=>{assert(await page.locator('#purchaseEntryQty').isVisible());assert.deepEqual(await css('#purchaseEntryQty',controlKeys),sales);await page.locator('#purchaseEntryQty').fill('2.5');assert.equal(await page.locator('#purchaseEntryQty').inputValue(),'2.5');return await geometry('#purchaseEntryQty');});
 await test('T05',`dialog focus ${width}`,async()=>{const out=[];for(const s of ['#purchaseEntryQty','#purchaseEntryTotal','#purchaseEntrySearch']){if(!await page.locator(s).count()||!await page.locator(s).isVisible())continue;await page.locator(s).focus();const c=await css(s,['outlineStyle','boxShadow','backgroundColor','borderColor']);out.push({s,c});assert.equal(c.outlineStyle,'none');assert.equal(c.boxShadow,'none');assert.notEqual(c.backgroundColor,'rgba(0, 0, 0, 0)');}assert(out.length>=2);return out;});
 await page.evaluate(()=>closeTransactionEntry());
 await show('catalog');await seed();
 await test('P01',`tabs ${width}`,async()=>{assert.deepEqual(await css('#productsTabList',tabKeys),referenceTabs);assert.deepEqual(await css('#productsTabCatalog',controlKeys),referenceTab);for(const s of ['#productsTabCatalog','#productsTabRecipe','#productsTabInventory','#productsTabProfitability']){await page.locator(s).focus();await page.locator(s).scrollIntoViewIfNeeded();assert(await page.locator(s).isVisible());}return await geometry('#productsTabList');});
 await page.evaluate(()=>renderProductDetail('0'));await settle();
 await test('P05',`populated detail ${width}`,async()=>{const g=await geometry('#productDetail');assert(g.height>960);assert.equal(g.overflowY,'visible');assert(g.scrollHeight<=g.clientHeight+1);return g;});
 await test('P06',`composition ${width}`,async()=>{const r=await page.locator('.product-recipe-composition table').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};}));assert.equal(r.length,2);if(width>=1024)assert.equal(r[0].y,r[1].y);else assert(r[1].y>=r[0].y+r[0].height);return r;});
 for(const [id,tab,prefix,state] of [['P04','catalog','productsCatalog','productsCatalogPagination'],['I03','inventory','inventoryItems','inventoryItemsPagination'],['R07','profitability','productsPp','productProfitabilityPageState']]){
 await show(tab);await seed();
 await test(id,`pagination ${width}`,async()=>{const nav=prefix==='productsPp'?'productProfitabilityPagination':prefix+'Pagination';const g=await fit('#'+nav);assert(await page.locator('#'+prefix+'PrevPage').isDisabled());await page.locator('#'+prefix+'NextPage').click();assert(await page.evaluate(state=>(window[state].currentPage||window[state].page)===2,state));if(prefix==='productsPp'){await page.locator('#'+prefix+'LastPage').click();assert(await page.locator('#'+prefix+'NextPage').isDisabled());await page.locator('#'+prefix+'FirstPage').click();}else{assert.match(await page.locator('#'+prefix+'PageIndicator').innerText(),/^Page 2 of \d+$/);const setter=prefix==='productsCatalog'?'setProductsCatalogPageSize':'setInventoryItemsPageSize';await page.evaluate(([fn])=>window[fn](50),[setter]);assert(await page.evaluate(state=>window[state].currentPage===1&&window[state].pageSize===50,state));assert.equal(await page.locator('#'+prefix+'PageIndicator').innerText(),'Page 1 of 1');await page.evaluate(([fn])=>window[fn](15),[setter]);}assert(await page.locator('#'+prefix+'PrevPage').isDisabled());const c=await css('#'+prefix+'NextPage',controlKeys);assert.equal(c.height,'36px');assert.equal(c.borderRadius,'8px');assert.equal(c.fontSize,'14px');for(const b of await page.locator('#'+nav+' button').all()){const r=await b.boundingBox();assert(r&&r.x>=0&&r.x+r.width<=width+1,JSON.stringify(r));}return {g,c};});
 }
 await show('recipe');
 await page.evaluate(()=>{const el=initializeStableDashboardElements();const variant={type:'Cold',sellingPrice:18000,components:Array.from({length:35},(_,i)=>({ingredientName:'Component '+i,UsageQty:2,BaseUOM:'g',standardCost:10,componentCost:20})),standardCostConfiguration:Array.from({length:35},(_,i)=>({ItemID:String(i),ItemName:'Component '+i,UsageQty:2,BaseUOM:'g',currentStandardCost:10}))};cogsRecipeReadModel={products:[{ID_Prod:'demo',variants:[variant]}]};el.cogsRecipeProduct.innerHTML='<option value="demo">Demo</option>';el.cogsRecipeVariant.innerHTML='<option value="Cold">Cold</option>';renderCogsRecipeSelection();});await settle();
 for(const [id,body] of [['C03','cogsRecipeTableBody'],['C04','standardCostConfigurationBody']])await test(id,`35 loaded rows ${width}`,async()=>{assert.equal(await page.locator('#'+body+' tr').count(),35);const g=await page.locator('#'+body).evaluate(e=>{const w=e.closest('.products-grid-scroll'),c=getComputedStyle(w);return {height:w.clientHeight,scrollHeight:w.scrollHeight,width:w.clientWidth,scrollWidth:w.scrollWidth,overflowX:c.overflowX};});assert(g.height>=g.scrollHeight-1);if(g.scrollWidth>g.width)assert(['auto','scroll'].includes(g.overflowX));return g;});
 await test('C05',`dynamic usage ${width}`,async()=>{assert.deepEqual(await css('#standardCostConfigurationBody input',controlKeys),sales);const input=page.locator('#standardCostConfigurationBody input').first();await input.fill('3.25');assert.equal(await input.inputValue(),'3.25');await input.focus();return await css('#standardCostConfigurationBody input',['backgroundColor','outlineStyle','boxShadow']);});
 for(const [id,s] of [['C01','#cogsRecipeHeading'],['I01','#inventoryItemsHeading'],['R01','#productProfitabilityHeading']])await test(id,`hidden heading ${width}`,async()=>{const c=await css(s,['position','width','height']);assert.equal(c.position,'absolute');assert.equal(c.height,'1px');if(id==='C01')assert(await page.locator('#cogsRecipePeriod').isHidden());return c;});
 await test('C02',`recipe filters ${width}`,async()=>{for(const s of ['#cogsRecipeKind','#cogsRecipeProduct','#cogsRecipeVariant']){const c=await filterParity(s,referenceFilter);}return await fit('.cogs-recipe-controls');});
 await show('profitability');await seed();
 await test('R02',`KPI reference ${width}`,async()=>{assert.deepEqual(await css('#productsPanelProfitability .hf-kpi-card',['display','padding','borderRadius','gridTemplateRows']),referenceKpi.card);assert.deepEqual(await css('#productsPanelProfitability .hf-kpi-icon',controlKeys),referenceKpi.icon);assert.deepEqual(await css('#productsPanelProfitability .hf-kpi-icon',['width','height']),await css('#dashboardPanelOverview .hf-kpi-icon',['width','height']));assert.deepEqual(await css('#productsPanelProfitability .overview-kpi-value',['fontSize','fontWeight','lineHeight']),referenceKpi.value);return await geometry('#productsPanelProfitability .hf-kpi-card:first-child');});
 await test('R03',`KPI icons ${width}`,async()=>{const classes=await page.locator('#productsPanelProfitability .hf-kpi-icon i').evaluateAll(es=>es.map(e=>e.className));assert.equal(new Set(classes).size,6);return classes;});
 await test('R05',`toolbar ${width}`,async()=>{const g=await fit('.pp-toolbar');assert.equal((await css('#productsPpSearchInput',['flexGrow'])).flexGrow,'1');return g;});
 for(const [id,selectors] of [['R06',['#productsPpCategoryFilter','#productsPpTypeFilter']],['R08',['#productsPpPageSize']]])await test(id,`filters ${width}`,async()=>{const out=[];for(const s of selectors){const c=await filterParity(s,referenceFilter);out.push(c);}return out;});
 }
 await test('T02','status selection/reset',async()=>{await page.evaluate(()=>showPage('transactions'));await page.locator('#transactionsIsActive').selectOption('all');return await page.evaluate(()=>{if(transactionsLifecycleState!=='all'||transactionsPages[activeTransactionsTab]!==1)throw Error('Status/reset mismatch');return {status:transactionsLifecycleState,page:transactionsPages[activeTransactionsTab]};});});
 await test('T03','page size persistence/reset',async()=>{return await page.evaluate(()=>{setTransactionsPageSize(25);initializeTransactionsPageSize();if(transactionsPageSize!==25||Object.values(transactionsPages).some(p=>p!==1))throw Error('Page size/reset mismatch');setTransactionsPageSize(15);return {pageSize:transactionsPageSize,pages:transactionsPages};});});
 await show('profitability');await seed();
 await test('R06','category/type/search filtering',async()=>{return await page.evaluate(()=>{productProfitabilityPageState.filter={category:'Coffee',type:'Hot',search:'product 1'};const rows=getFilteredSortedProducts();if(!rows.length||rows.some(p=>p.category!=='Coffee'||p.type!=='Hot'||!p.productName.includes('Product 1')))throw Error('Filter mismatch');productProfitabilityPageState.filter={category:'',type:'',search:''};return rows.map(p=>p.productName);});});
 await test('R08','all page sizes and persisted initialization',async()=>{return await page.evaluate(()=>{const out=[];for(const size of [10,25,50,100]){setProductsTabProfitabilityPageSize(size);initializeProductsTabProfitabilityPageSize();if(productProfitabilityPageState.pageSize!==size||productProfitabilityPageState.page!==1)throw Error('Size mismatch');out.push(size);}return out;});});
 await show('recipe');
 await test('T05','dynamic number/text/select focus',async()=>{const out=[];for(const s of ['#standardCostConfigurationBody input','#proposedSellingPrice','#cogsRecipeProduct']){const input=page.locator(s).first();await input.focus();const focused=await css(s,['outlineStyle','boxShadow','backgroundColor']);await input.blur();const blurred=await css(s,['backgroundColor']);assert.equal(focused.outlineStyle,'none');assert.equal(focused.boxShadow,'none');assert.notEqual(focused.backgroundColor,blurred.backgroundColor);out.push({s,focused,blurred});}return out;});
 await show('profitability');await seed();
 await test('R04','available/missing/partial/zero prior',async()=>{return await page.evaluate(()=>{const base={productId:'1',revenue:200,cogs:80,grossProfit:120,units:2,comparisonRevenue:100,comparisonGrossProfit:50};const out=[];for(const products of [[base],[{...base,comparisonRevenue:null}],[base,{...base,comparisonGrossProfit:null}],[{...base,comparisonRevenue:0,comparisonGrossProfit:0}],[]]){productProfitabilityDataCache=products;updateProductProfitabilityKpis();out.push(Array.from(document.querySelectorAll('#productsPanelProfitability .hf-kpi-comparison strong')).map(e=>e.textContent));}if(JSON.stringify(out[0])!==JSON.stringify(['+100.0%','+60.0%','+140.0%','+10.0 pp','N/A','N/A']))throw Error(JSON.stringify(out));for(const row of out.slice(1))if(row.some(s=>s!=='N/A'))throw Error(JSON.stringify(out));return out;});});
 assert.equal(errors.length,0,errors.join(';'));
 fs.writeFileSync('tests/visual-acceptance-closure.evidence.json',JSON.stringify({environment:'local assembled UI, synthetic data, ephemeral system Chrome',results},null,2)+'\n');
 console.log(JSON.stringify(results.filter(r=>r.status==='FAIL'),null,2));console.log(`${results.filter(r=>r.status==='PASS').length}/${results.length} requirement/viewport checks passed`);
 } finally {await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
