interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === 'docs.mrlstr.com') {
      url.hostname = 'mrlstr.com';
      url.protocol = 'https:';
      if (url.pathname !== '/docs' && !url.pathname.startsWith('/docs/')) {
        url.pathname = '/docs' + url.pathname;
      }
      return Response.redirect(url.toString(), 308);
    }
    if (url.hostname === 'www.mrlstr.com') {
      url.hostname = 'mrlstr.com';
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 308);
    }
    return env.ASSETS.fetch(request);
  },
};
