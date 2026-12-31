export default {async fetch(request,env){
 const u=new URL(request.url)
 if(u.pathname==='/review'||u.pathname.startsWith('/review/'))return reviewRoute(request,env,REVIEW_DOCS)
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405})
 const k=u.pathname==='/'?'/index.html':u.pathname
 if(!Object.hasOwn(files,k))return new Response('Not found',{status:404})
 const [mime,data,hash,packed]=files[k]
 const headers={'Content-Type':mime,'ETag':'"'+hash+'"','Cache-Control':k==='/index.html'?'public, max-age=0, must-revalidate':'public, max-age=86400','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; connect-src 'self'; img-src 'self'; font-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}
 if(request.headers.get('if-none-match')===headers.ETag)return new Response(null,{status:304,headers})
 if(request.method==='HEAD')return new Response(null,{headers})
 const bytes=Uint8Array.from(atob(data),x=>x.charCodeAt(0))
 const body=packed?new Response(bytes).body.pipeThrough(new DecompressionStream('gzip')):bytes
 return new Response(body,{headers})
}}
