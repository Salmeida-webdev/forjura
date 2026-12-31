import {defineConfig} from 'astro/config';
import react from '@astrojs/react';
export default defineConfig({
  integrations:[react()],
  outDir:'./build-web',
  output:'static',
  security:{
    csp:{
      scriptDirective:{strictDynamic:true},
      styleDirective:{resources:["'self'","'unsafe-inline'"]},
      directives:[
        "default-src 'self'",
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "connect-src 'self' https://forjura-api.treinador-jhonysmariani-941.workers.dev",
        "worker-src 'self' blob:",
        "object-src 'none'",
        "base-uri 'self'"
      ]
    }
  }
});
