import {models} from '../engine.js';
export function GET(){
 const origin='https://forjura.netlify.app';
 const paths=['/','/en/','/privacidade/','/en/privacidade/',...models.flatMap(m=>['/produtos/'+m.id+'/','/en/produtos/'+m.id+'/'])];
 return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml'}});
}
