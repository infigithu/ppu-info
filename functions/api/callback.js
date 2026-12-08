function renderOAuthResponse(status, content) {
  const payload = JSON.stringify(content);
  const html = `<!doctype html>
<html>
  <head><meta charset="utf-8" /><title>Authorizing...</title></head>
  <body>
    <script>
      (function () {
        function receiveMessage(e) {
          window.opener.postMessage(
            'authorization:github:${status}:' + ${JSON.stringify(payload)},
            e.origin
          );
          window.removeEventListener('message', receiveMessage, false);
        }
        window.addEventListener('message', receiveMessage, false);
        window.opener.postMessage('authorizing:github', '*');
      })();
    </script>
  </body>
</html>`;

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

export async function onRequest(context) {
  const { request, env } = context;
  const clientId = env.GITHUB_CLIENT_ID;
  const clientSecret = env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return new Response(
      'Missing GITHUB_CLIENT_ID or GITHUB_CLIENT_SECRET environment variable in Cloudflare Pages.',
      { status: 500 },
    );
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code');

  if (!code) {
    return renderOAuthResponse('error', { error: 'Missing authorization code from GitHub.' });
  }

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
      }),
    });

    const data = await tokenRes.json();

    if (data.error || !data.access_token) {
      return renderOAuthResponse('error', {
        error: data.error_description || data.error || 'GitHub OAuth token exchange failed.',
      });
    }

    return renderOAuthResponse('success', {
      token: data.access_token,
      provider: 'github',
    });
  } catch (err) {
    return renderOAuthResponse('error', {
      error: err instanceof Error ? err.message : 'Unexpected OAuth error.',
    });
  }
}
