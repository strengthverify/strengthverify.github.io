import {readFileSync, existsSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const read = file => readFileSync(new URL('./dist/'+file,import.meta.url), 'utf8')
const home = read('index.html')
const url = 'https://strengthverify.github.io/'
assert(home.includes('<link rel="canonical" href="'+url+'">'))
assert(read('sitemap.xml').includes('<loc>'+url+'</loc>'))
assert(read('robots.txt').includes('Sitemap: '+url+'sitemap.xml'))
assert(home.includes('http-equiv="Content-Security-Policy"'))
for (const rule of ["default-src 'none'", "script-src 'self'", "form-action 'none'", "base-uri 'none'", "object-src 'none'"]) {
  assert(home.includes(rule+';') || home.includes(rule+'"'), rule)
}
assert(!/unsafe-eval|location\.replace/.test(home))
for (const [,path] of home.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
  assert(existsSync(new URL('./dist'+path,import.meta.url)),path)
}
const app=JSON.parse(read('manifest.webmanifest'))
assert.equal(app.start_url,'/')
for (const icon of app.icons) assert(existsSync(new URL('./dist'+icon.src,import.meta.url)),icon.src)
console.log('Passed policy, asset, canonical URL, sitemap and manifest checks.')
