export const onRequest=({request})=>new Response('User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: '+new URL(request.url).origin+'/sitemap.xml\n');
