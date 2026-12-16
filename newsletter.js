(() => {
    const newsletterSection = document.querySelector('.newsletter-section');
    const newsletterGrid = document.getElementById('newsletter-grid');
    const newsletterStatus = document.getElementById('newsletter-status');
    const retryButton = document.getElementById('newsletter-retry');

    if (!newsletterSection || !newsletterGrid || !newsletterStatus || !retryButton) return;

    const publicR2Origin = 'https://pub-128bb12fd7cd4d1d98075c65f83a1858.r2.dev';
    const apiUrl = newsletterSection.dataset.apiUrl?.trim();
    const isConfigured = apiUrl && !apiUrl.includes('YOUR_ACCOUNT_SUBDOMAIN');

    const setStatus = (message, isError = false) => {
        newsletterStatus.textContent = message;
        newsletterStatus.hidden = false;
        newsletterStatus.classList.toggle('is-error', isError);
    };

    const isNewsletterRecord = item => {
        if (!item || typeof item.title !== 'string' || typeof item.date !== 'string' ||
            typeof item.url !== 'string' ||
            !(item.thumbnailUrl === undefined || item.thumbnailUrl === null || typeof item.thumbnailUrl === 'string')) {
            return false;
        }

        const parsedDate = new Date(`${item.date}T00:00:00.000Z`);
        if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== item.date) return false;

        try {
            const url = new URL(item.url);
            if (url.origin !== publicR2Origin ||
                !url.pathname.startsWith('/newsletters/') ||
                !url.pathname.toLowerCase().endsWith('.pdf')) return false;

            if (item.thumbnailUrl === undefined || item.thumbnailUrl === null) return true;

            const thumbnailUrl = new URL(item.thumbnailUrl);
            const pdfPath = decodeURIComponent(url.pathname).toLowerCase().slice(0, -4);
            const thumbnailPath = decodeURIComponent(thumbnailUrl.pathname).toLowerCase();
            return thumbnailUrl.origin === publicR2Origin &&
                thumbnailPath.startsWith('/newsletters/') &&
                /\.(jpe?g|png|webp)$/.test(thumbnailPath) &&
                thumbnailPath.slice(0, thumbnailPath.lastIndexOf('.')) === pdfPath;
        } catch {
            return false;
        }
    };

    const formatDate = date => new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC'
    }).format(new Date(`${date}T12:00:00.000Z`));

    const createNewsletterCard = (newsletter, index) => {
        const card = document.createElement('a');
        card.className = 'newsletter-card';
        card.href = newsletter.url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        card.style.animationDelay = `${Math.min(index, 8) * 55}ms`;
        card.setAttribute('aria-label', `Open ${newsletter.title}, published ${formatDate(newsletter.date)}, in a new tab`);

        const cover = document.createElement('div');
        cover.className = 'newsletter-card-cover';
        cover.setAttribute('aria-hidden', 'true');

        const placeholder = document.createElement('div');
        placeholder.className = 'newsletter-card-placeholder';

        const placeholderBrand = document.createElement('span');
        placeholderBrand.className = 'newsletter-card-placeholder-brand';
        placeholderBrand.textContent = 'OSPREY / RACING';

        const placeholderTitle = document.createElement('span');
        placeholderTitle.className = 'newsletter-card-placeholder-title';
        placeholderTitle.textContent = 'Official Publications';

        placeholder.append(placeholderBrand, placeholderTitle);
        cover.append(placeholder);

        if (newsletter.thumbnailUrl) {
            const image = document.createElement('img');
            image.className = 'newsletter-card-image';
            image.src = newsletter.thumbnailUrl;
            image.alt = '';
            image.loading = 'lazy';
            image.decoding = 'async';
            image.addEventListener('load', () => {
                card.style.aspectRatio = `${image.naturalWidth} / ${image.naturalHeight}`;
                cover.classList.add('has-image');
            }, { once: true });
            image.addEventListener('error', () => {
                card.style.aspectRatio = '';
                cover.classList.remove('has-image');
            }, { once: true });
            cover.append(image);
        }

        const meta = document.createElement('span');
        meta.className = 'newsletter-card-meta';

        const type = document.createElement('span');
        type.textContent = 'Osprey Racing / PDF';

        const date = document.createElement('time');
        date.className = 'newsletter-card-date';
        date.dateTime = newsletter.date;
        date.textContent = formatDate(newsletter.date);

        meta.append(type, date);

        const title = document.createElement('h3');
        title.textContent = newsletter.title;

        const openLabel = document.createElement('span');
        openLabel.className = 'newsletter-card-open';
        openLabel.textContent = 'Open publication';

        const content = document.createElement('div');
        content.className = 'newsletter-card-content';
        content.append(meta, title, openLabel);

        card.append(cover, content);
        return card;
    };

    const loadNewsletters = async () => {
        retryButton.hidden = true;
        retryButton.disabled = true;
        newsletterGrid.replaceChildren();
        newsletterStatus.classList.remove('is-error');
        setStatus('Loading newsletters…');

        if (!isConfigured) {
            setStatus('The newsletter archive is not connected yet. Please check back soon.', true);
            retryButton.hidden = false;
            retryButton.disabled = false;
            console.error('Newsletter service is not configured. Set data-api-url on .newsletter-section to the deployed Worker endpoint.');
            return;
        }

        try {
            const response = await fetch(apiUrl, { headers: { Accept: 'application/json' }, cache: 'no-store' });
            if (!response.ok) throw new Error(`Newsletter service returned HTTP ${response.status}.`);

            const payload = await response.json();
            if (!payload || !Array.isArray(payload.newsletters)) {
                throw new TypeError('Newsletter service returned an invalid response.');
            }

            if (!payload.newsletters.every(isNewsletterRecord)) {
                throw new TypeError('Newsletter service returned an invalid newsletter entry.');
            }

            const newsletters = payload.newsletters
                .slice()
                .sort((first, second) => second.date.localeCompare(first.date) || first.title.localeCompare(second.title));

            if (newsletters.length === 0) {
                setStatus('No newsletters have been published yet.');
                return;
            }

            newsletterGrid.append(...newsletters.map(createNewsletterCard));
            newsletterStatus.hidden = true;
        } catch (error) {
            console.error('Unable to load Osprey Racing newsletters:', error);
            setStatus('We couldn’t load the newsletter archive right now. Please try again.', true);
            retryButton.hidden = false;
        } finally {
            retryButton.disabled = false;
        }
    };

    retryButton.addEventListener('click', loadNewsletters);
    document.querySelector('.tab-btn[data-tab="newsletter"]')?.addEventListener('click', loadNewsletters);
    document.getElementById('information-menu-newsletter')?.addEventListener('click', loadNewsletters);
})();
