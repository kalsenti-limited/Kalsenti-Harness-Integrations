// Tests assert production defaults, so the documented local-testing overrides
// must not leak in from the environment. Runs before any test module loads.
delete process.env.KALSENTI_SITE;
delete process.env.KALSENTI_GATEWAY_URL;
delete process.env.KALSENTI_OAUTH_CLIENT_ID;
delete process.env.KALSENTI_API_KEY;