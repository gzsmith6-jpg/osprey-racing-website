const NEWSLETTER_PREFIX = 'newsletters/';
const DATE_PATTERN = /^(\d{4}-\d{2}-\d{2})-(.+)\.pdf$/i;
const IMAGE_EXTENSION_PATTERN = /\.(jpe?g|png|webp)$/i;

function getAllowedOrigins(env) {
    return new Set((env.ALLOWED_ORIGINS || '')
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean));
}

function createHeaders(origin, allowedOrigins) {
    const headers = new Headers({
        'Cache-Control': 'no-store',
        'Content-Type': 'application/json; charset=utf-8',
        'Vary': 'Origin'
    });

    if (origin && allowedOrigins.has(origin)) {
        headers.set('Access-Control-Allow-Origin', origin);
        headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
        headers.set('Access-Control-Allow-Headers', 'Accept, Content-Type');
        headers.set('Access-Control-Max-Age', '86400');
    }

    return headers;
}

function jsonResponse(body, status, headers) {
    return new Response(JSON.stringify(body), { status, headers });
}

function parseNewsletter(key, publicBaseUrl) {
    if (!key.startsWith(NEWSLETTER_PREFIX) || !key.toLowerCase().endsWith('.pdf')) return null;

    const fileName = key.slice(key.lastIndexOf('/') + 1);
    const match = DATE_PATTERN.exec(fileName);
    if (!match) return null;

    const date = new Date(`${match[1]}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== match[1]) return null;

    const title = match[2]
        .replace(/[-_]+/g, ' ')
        .trim()
        .replace(/\b[a-z]/g, character => character.toUpperCase());
    if (!title) return null;

    const encodedKey = key.split('/').map(encodeURIComponent).join('/');
    return {
        title,
        date: match[1],
        url: `${publicBaseUrl}/${encodedKey}`,
        thumbnailUrl: null
    };
}

async function listNewsletters(bucket, publicBaseUrl) {
    const newsletters = [];
    const thumbnails = new Map();
    let cursor;

    do {
        const options = { prefix: NEWSLETTER_PREFIX, limit: 1000 };
        if (cursor) options.cursor = cursor;

        const page = await bucket.list(options);
        for (const object of page.objects) {
            const newsletter = parseNewsletter(object.key, publicBaseUrl);
            if (newsletter) {
                newsletters.push({ key: object.key, newsletter });
                continue;
            }

            if (object.key.startsWith(NEWSLETTER_PREFIX) && IMAGE_EXTENSION_PATTERN.test(object.key)) {
                const extensionIndex = object.key.lastIndexOf('.');
                thumbnails.set(object.key.slice(0, extensionIndex).toLowerCase(), object.key);
            }
        }

        if (page.truncated && !page.cursor) {
            throw new Error('R2 newsletter listing was truncated without a continuation cursor.');
        }
        cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);

    for (const { key, newsletter } of newsletters) {
        const thumbnailKey = thumbnails.get(key.slice(0, -4).toLowerCase());
        if (thumbnailKey) {
            const encodedThumbnailKey = thumbnailKey.split('/').map(encodeURIComponent).join('/');
            newsletter.thumbnailUrl = `${publicBaseUrl}/${encodedThumbnailKey}`;
        }
    }

    return newsletters
        .map(({ newsletter }) => newsletter)
        .sort((first, second) =>
            second.date.localeCompare(first.date) || first.title.localeCompare(second.title)
        );
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const origin = request.headers.get('Origin');
        const allowedOrigins = getAllowedOrigins(env);
        const headers = createHeaders(origin, allowedOrigins);

        if (url.pathname !== '/api/newsletters') {
            return jsonResponse({ error: 'Not found.' }, 404, headers);
        }

        if (request.method === 'OPTIONS') {
            if (!origin || !allowedOrigins.has(origin)) {
                return jsonResponse({ error: 'Origin not allowed.' }, 403, headers);
            }
            return new Response(null, { status: 204, headers });
        }

        if (request.method !== 'GET') {
            headers.set('Allow', 'GET, OPTIONS');
            return jsonResponse({ error: 'Method not allowed.' }, 405, headers);
        }

        if (origin && !allowedOrigins.has(origin)) {
            return jsonResponse({ error: 'Origin not allowed.' }, 403, headers);
        }

        try {
            const publicBaseUrl = env.NEWSLETTER_PUBLIC_BASE_URL?.replace(/\/+$/, '');
            if (!publicBaseUrl || new URL(publicBaseUrl).protocol !== 'https:') {
                throw new Error('NEWSLETTER_PUBLIC_BASE_URL must be configured as an HTTPS URL.');
            }

            const newsletters = await listNewsletters(env.NEWSLETTERS, publicBaseUrl);
            return jsonResponse({ newsletters }, 200, headers);
        } catch (error) {
            console.error('Failed to list newsletters from the R2 bucket:', error);
            return jsonResponse({ error: 'Unable to load newsletters.' }, 500, headers);
        }
    }
};
