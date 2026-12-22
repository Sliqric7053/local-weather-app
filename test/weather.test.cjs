const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname,'../main.js'),'utf8');
test('city search, unit toggle and denied device location', async()=>{
  const el=()=>({addEventListener(e,fn){this[e]=fn;},replaceChildren(...nodes){this.nodes=nodes;}});
  const input={value:'Berlin'}, bucket=el(), form=el(), location=el(), c=el(), f=el();
  const ids={'city':input,'temp-data':bucket,'form-container':form,'use-location':location,'show-celcius':c,'show-fahrenheit':f};
  const calls=[];
  vm.runInNewContext(source,{URL,URLSearchParams,document:{getElementById:id=>ids[id],createElement:el},
    navigator:{geolocation:{getCurrentPosition(_,denied){denied();}}},
    fetch:async url=>{
      calls.push(url);
      return {ok:true,json:async()=>url.hostname.startsWith('geocoding-')
        ? {results:[{name:'Berlin',country:'Germany',latitude:52.5,longitude:13.4}]}
        : {current:{temperature_2m:10,weather_code:0},daily:{temperature_2m_min:[5],temperature_2m_max:[12]}}};
    }});
  await form.submit({preventDefault(){}});
  assert.equal(calls[0].searchParams.get('name'),'Berlin');
  assert.equal(calls[1].searchParams.get('latitude'),'52.5');
  assert.match(bucket.nodes[0].textContent,/Berlin, Germany.*Clear/);
  assert.match(bucket.nodes[1].textContent,/10 °C/);
  f.click();assert.match(bucket.nodes[1].textContent,/50 °F/);
  c.click();assert.match(bucket.nodes[1].textContent,/10 °C/);
  location.click();assert.match(bucket.textContent,/Location unavailable/);
  assert.equal(calls.length,2);
});
