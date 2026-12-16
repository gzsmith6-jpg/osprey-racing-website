        const CLOUDFLARE_R2_BASE_URL = 'https://pub-128bb12fd7cd4d1d98075c65f83a1858.r2.dev';

        function mediaUrl(path) {
            const relativePath = path.replace(/^\/+/, '');
            const mediaPrefix = relativePath.startsWith('videos/') || relativePath.startsWith('OffTrack/') ? '' : 'media/';
            return `${CLOUDFLARE_R2_BASE_URL}/${mediaPrefix}${relativePath}`;
        }

        function modelUrl(filename) {
            return `${CLOUDFLARE_R2_BASE_URL}/models/${encodeURIComponent(filename)}`;
        }

        document.querySelectorAll('[data-media-path]').forEach(element => {
            element.src = mediaUrl(element.dataset.mediaPath);
            if (element instanceof HTMLSourceElement) element.closest('video')?.load();
        });

        const sponsorImageUrl = filename =>
            `${CLOUDFLARE_R2_BASE_URL}/logopartners/${encodeURIComponent(filename)}`;

        document.querySelectorAll('[data-sponsor-image]').forEach(image => {
            image.src = sponsorImageUrl(image.dataset.sponsorImage);
        });

        const sponsorsViewPrompt = document.querySelector('.sponsors-view-prompt');

        if (sponsorsViewPrompt) {
            const updateSponsorsPromptVisibility = () => {
                if (!document.getElementById('tab-sponsors').classList.contains('active')) return;

                const hero = sponsorsViewPrompt.closest('.sponsors-hero');
                const heroMidpoint = hero.getBoundingClientRect().top +
                    window.scrollY +
                    hero.offsetHeight / 2;
                const isPastHeroMidpoint = window.scrollY >= heroMidpoint;

                sponsorsViewPrompt.classList.toggle('is-hidden', isPastHeroMidpoint);
                sponsorsViewPrompt.setAttribute('aria-hidden', String(isPastHeroMidpoint));
                sponsorsViewPrompt.tabIndex = isPastHeroMidpoint ? -1 : 0;
            };

            window.addEventListener('scroll', updateSponsorsPromptVisibility, { passive: true });
            window.addEventListener('resize', updateSponsorsPromptVisibility);
        }

        // Countdown clock settings: update the label/date or set enabled to false to hide it.
        const countdownConfig = {
            enabled: false, // Set to true to enable the countdown clock.
            label: 'NEXT RACE START IN',
            targetDate: '2027-05-12T08:00:00-04:00' // Example date; replace with the event start time and timezone.
        };
        const countdownElement = document.getElementById('hero-countdown');
        const countdownTitle = document.getElementById('countdown-title');
        const countdownTarget = new Date(countdownConfig.targetDate).getTime();

        if (countdownConfig.enabled && Number.isFinite(countdownTarget)) {
            countdownTitle.textContent = countdownConfig.label;
            countdownElement.hidden = false;

            const countdownValues = {
                days: document.getElementById('countdown-days'),
                hours: document.getElementById('countdown-hours'),
                minutes: document.getElementById('countdown-minutes'),
                seconds: document.getElementById('countdown-seconds')
            };
            const activeSegments = {
                0: ['a', 'b', 'c', 'd', 'e', 'f'],
                1: ['b', 'c'],
                2: ['a', 'b', 'g', 'e', 'd'],
                3: ['a', 'b', 'g', 'c', 'd'],
                4: ['f', 'g', 'b', 'c'],
                5: ['a', 'f', 'g', 'c', 'd'],
                6: ['a', 'f', 'g', 'e', 'c', 'd'],
                7: ['a', 'b', 'c'],
                8: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
                9: ['a', 'b', 'c', 'd', 'f', 'g']
            };

            function renderCountdownDigits(element, value) {
                const fragment = document.createDocumentFragment();
                const digits = String(value).padStart(2, '0');

                for (const digit of digits) {
                    const digitElement = document.createElement('span');
                    digitElement.className = 'countdown-digit';
                    digitElement.setAttribute('aria-hidden', 'true');

                    for (const segment of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) {
                        const segmentElement = document.createElement('span');
                        segmentElement.className = `countdown-segment countdown-segment-${segment}`;
                        if (activeSegments[digit].includes(segment)) segmentElement.classList.add('is-lit');
                        digitElement.appendChild(segmentElement);
                    }

                    fragment.appendChild(digitElement);
                }

                element.replaceChildren(fragment);
            }

            function updateCountdown() {
                const remainingSeconds = Math.max(0, Math.floor((countdownTarget - Date.now()) / 1000));
                const days = Math.floor(remainingSeconds / 86400);
                const hours = Math.floor((remainingSeconds % 86400) / 3600);
                const minutes = Math.floor((remainingSeconds % 3600) / 60);
                const seconds = remainingSeconds % 60;

                renderCountdownDigits(countdownValues.days, days);
                renderCountdownDigits(countdownValues.hours, hours);
                renderCountdownDigits(countdownValues.minutes, minutes);
                renderCountdownDigits(countdownValues.seconds, seconds);
                document.querySelector('.countdown-display').setAttribute(
                    'aria-label',
                    `${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds remaining`
                );
            }

            updateCountdown();
            window.setInterval(updateCountdown, 1000);
        } else if (countdownConfig.enabled) {
            console.error(`Invalid countdown target date: ${countdownConfig.targetDate}`);
        }

        const sponsorTiers = {
            tierOne: [
                { name: 'Brumos', image: 'brumoslogo.png', url: 'https://www.thebrumoscollection.com/' }
            ],
            tierTwo: [
                { name: 'Monster Energy', image: 'Monsterlogo.png', url: 'https://www.monsterenergy.com/en-us/' },
                { name: 'SOLIDWORKS', image: 'solidworkslogo.png', url: 'https://www.solidworks.com/' },
                { name: 'Staerk Design', image: 'staerklogo.png', url: 'https://staerkdesign.com/' },
                { name: 'UNF SG', image: 'UNFlogo.png', url: 'https://www.unf.edu/sg/' },
                { name: 'Jax Precision', image: 'JAXlogo.png', url: 'https://www.jaxmfg.com/' },
                { name: 'Airtech', image: 'airtechlogo.png', url: 'https://airtech.com/' },
                { name: 'MoTeC', image: 'moteclogo.png', url: 'https://www.motec.com.au/' },
                { name: 'The Amelia', image: 'amelialogo.png', url: 'https://ameliaconcours.com/' },
                { name: 'Atlas Air', image: 'atlaslogo.png', url: 'https://www.atlasair.com/' },
                { name: 'ChassisSim', image: 'chassislogo.png', url: 'https://www.chassissim.com/' }
            ],
            tierThree: [
                { name: 'VR3', image: 'VR3logo.png', url: 'https://vr3.ca/' },
                { name: 'SAE', image: 'SAElogo.png', url: 'https://www.saeflorida.org/' },
                { name: 'OZ', image: 'OZlogo.png', url: 'https://www.ozracing.com/' },
                { name: 'Hoosier', image: 'hoosierlogo.png', url: 'https://www.hoosiertire.com/' },
                { name: 'SKF', image: 'SKFlogo.png', url: 'https://www.skf.com/us' },
                { name: 'FK', image: 'FKlogo.png', url: 'https://www.fkrodends.com/' },
                { name: 'Composite Envisions', image: 'compositelogo.png', url: 'https://www.compositeenvisions.com/' },
                { name: 'Siemens', image: 'siemenslogo.png', url: 'https://www.siemens.com/en-us/' },
                { name: 'Deatschwerks', image: 'Deatschwerkslogo.png', url: 'https://deatschwerks.com/' },
                { name: '3Dconnexion', image: '3dconnexionlogo.png', url: 'https://3dconnexion.com/us/' },
                { name: 'G. Haas Foundation', image: 'haaslogo.png', url: 'https://www.ghaasfoundation.org/' }
            ]
        };

        const sponsorTierGrids = {
            tierOne: document.getElementById('sponsors-featured-logo'),
            tierTwo: document.getElementById('sponsor-tier-two-grid'),
            tierThree: document.getElementById('sponsor-tier-three-grid')
        };

        Object.entries(sponsorTiers).forEach(([tier, sponsors]) => {
            sponsors.forEach(sponsor => {
                const link = document.createElement('a');
                link.className = tier === 'tierOne' ? 'sponsor-featured-logo' : 'sponsor-logo-link';
                if (sponsor.name === 'Brumos') link.classList.add('sponsor-brumos');
                if (sponsor.name === 'Staerk Design') link.classList.add('sponsor-staerk');
                if (sponsor.name === 'Deatschwerks') link.classList.add('sponsor-deatschwerks');
                link.href = sponsor.url;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.setAttribute('aria-label', `${sponsor.name} website`);

                const image = document.createElement('img');
                image.src = sponsorImageUrl(sponsor.image);
                image.alt = sponsor.name;
                image.loading = 'lazy';
                image.decoding = 'async';

                link.appendChild(image);
                sponsorTierGrids[tier].appendChild(link);
            });
        });

        // ---------- Tabs ----------
        const informationMenu = document.getElementById('information-menu');
        const informationMenuToggle = document.querySelector('.information-menu-toggle');
        const advisorDialog = document.getElementById('advisor-dialog');
        const advisorCard = document.getElementById('advisor-card');

        advisorCard.addEventListener('click', () => advisorDialog.showModal());
        advisorDialog.querySelector('.advisor-dialog-close').addEventListener('click', () => advisorDialog.close());
        advisorDialog.addEventListener('click', event => {
            if (event.target === advisorDialog) advisorDialog.close();
        });
        advisorDialog.addEventListener('close', () => advisorCard.focus());

        const processDialog = document.getElementById('process-dialog');
        const processDialogTitle = document.getElementById('process-dialog-title');
        const processCarousel = document.getElementById('process-carousel');
        const processCarouselTrack = document.getElementById('process-carousel-track');
        const processCarouselDots = document.getElementById('process-carousel-dots');
        const processDialogCopy = document.getElementById('process-dialog-copy');
        const processPreviousButton = processCarousel.querySelector('.process-carousel-previous');
        const processNextButton = processCarousel.querySelector('.process-carousel-next');
        let processDialogTrigger = null;
        let activeProcessSlide = 0;

        const processDetails = {
            design: {
                title: 'Design',
                photos: [
                    { src: 'Design1.png', alt: 'Osprey Racing design process photo 1' },
                    { src: 'Design2.png', alt: 'Osprey Racing design process photo 2' },
                    { src: 'Design3.png', alt: 'Osprey Racing design process photo 3' },
                    { src: 'Design4.png', alt: 'Osprey Racing design process photo 4' }
                ],
                paragraphs: [
                    'Every car starts as an idea shaped by performance goals, rules, available resources, and lessons from previous seasons. The team develops those ideas into detailed computer-aided designs (CAD) for the chassis, suspension, aerodynamics, and other vehicle systems.',
                    'Digital models help the team check fit, packaging, and clearances before parts are made. 3D-printed prototypes turn selected designs into physical parts that can be inspected and refined before committing to final fabrication.'
                ]
            },
            build: {
                title: 'Building',
                photos: [
                    { src: 'Building1.png', alt: 'Osprey Racing building process photo 1' },
                    { src: 'Building2.png', alt: 'Osprey Racing building process photo 2' },
                    { src: 'Building3.png', alt: 'Osprey Racing building process photo 3' },
                    { src: 'Building4.png', alt: 'Osprey Racing building process photo 4' },
                    { src: 'Building5.png', alt: 'Osprey Racing building process photo 5' }
                ],
                paragraphs: [
                    'Once designs are ready, the team turns drawings and models into real components. Members cut, shape, machine, weld, and assemble parts while coordinating work across the car’s systems.',
                    'The chassis and components come together through careful fitting and iteration. Building the car is a hands-on team effort that connects engineering decisions to the finished vehicle.'
                ]
            },
            test: {
                title: 'Testing',
                photos: [
                    { src: 'Test1.png', alt: 'Osprey Racing testing process photo 1' },
                    { src: 'Test2.png', alt: 'Osprey Racing testing process photo 2' },
                    { src: 'Test3.png', alt: 'Osprey Racing testing process photo 3' },
                    { src: 'Test4.png', alt: 'Osprey Racing testing process photo 4' }
                ],
                paragraphs: [
                    'Testing helps the team understand how the car performs outside of a computer model. Drivers and engineers evaluate the vehicle, review observations and data, and identify areas that need adjustment.',
                    'The team uses each test session to improve setup, reliability, and driver confidence, then applies what it learns to the next round of design and development.'
                ]
            },
            competition: {
                title: 'Competition',
                photos: [
                    { src: 'comp1.png', alt: 'Osprey Racing competition photo 1' },
                    { src: 'comp2.png', alt: 'Osprey Racing competition photo 2' },
                    { src: 'comp3.png', alt: 'Osprey Racing competition photo 3' },
                    { src: 'comp4.png', alt: 'Osprey Racing competition photo 4' }
                ],
                paragraphs: [
                    'Competition brings the team’s design, build, and testing work together. Students present the car, work through technical inspection, and compete in dynamic events that challenge the vehicle and the team.',
                    'The event is also a chance to learn from other universities, meet the Formula SAE community, and bring new ideas back to the next season.'
                ]
            },
        };

        function updateProcessCarousel() {
            const slideWidth = processCarouselTrack.clientWidth;
            activeProcessSlide = slideWidth
                ? Math.round(processCarouselTrack.scrollLeft / slideWidth)
                : 0;
            const lastSlide = processCarouselTrack.children.length - 1;
            processPreviousButton.disabled = lastSlide < 1;
            processNextButton.disabled = lastSlide < 1;
            processCarouselDots.querySelectorAll('.process-carousel-dot').forEach((dot, index) => {
                dot.setAttribute('aria-current', String(index === activeProcessSlide));
            });
        }

        function openProcessDialog(processKey, trigger) {
            const details = processDetails[processKey];
            processDialogTrigger = trigger;
            processDialogTitle.textContent = details.title;
            processCarouselTrack.replaceChildren();
            processCarouselDots.replaceChildren();
            processDialogCopy.replaceChildren();

            details.photos.forEach((photo, index) => {
                const image = document.createElement('img');
                image.className = 'process-carousel-slide';
                image.src = mediaUrl(photo.src);
                image.alt = photo.alt;
                image.loading = 'lazy';
                image.decoding = 'async';
                processCarouselTrack.appendChild(image);

                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'process-carousel-dot';
                dot.setAttribute('aria-label', `Show photo ${index + 1} of ${details.photos.length}`);
                dot.setAttribute('aria-current', String(index === 0));
                dot.addEventListener('click', () => {
                    processCarouselTrack.scrollTo({
                        left: index * processCarouselTrack.clientWidth,
                        behavior: 'instant'
                    });
                    updateProcessCarousel();
                });
                processCarouselDots.appendChild(dot);
            });

            details.paragraphs.forEach(text => {
                const paragraph = document.createElement('p');
                paragraph.textContent = text;
                processDialogCopy.appendChild(paragraph);
            });

            processCarousel.hidden = details.photos.length < 2;
            processDialog.showModal();
            processCarouselTrack.scrollTo({ left: 0, behavior: 'instant' });
            updateProcessCarousel();
        }

        document.querySelectorAll('.process-tab').forEach(button => {
            button.addEventListener('click', () => openProcessDialog(button.dataset.process, button));
        });
        const supportDialog = document.getElementById('support-dialog');
        const shopAddressDialog = document.getElementById('shop-address-dialog');
        let supportDialogTrigger = null;
        const openSupportDialog = trigger => {
            if (trigger.id === 'information-menu-support') {
                closeInformationMenu();
                supportDialogTrigger = informationMenuToggle;
            } else {
                supportDialogTrigger = trigger;
            }
            supportDialog.showModal();
        };
        document.getElementById('support-us-button').addEventListener('click', event => {
            openSupportDialog(event.currentTarget);
        });
        document.getElementById('information-menu-support').addEventListener('click', event => {
            openSupportDialog(event.currentTarget);
        });
        supportDialog.querySelector('.process-dialog-close').addEventListener('click', () => supportDialog.close());
        supportDialog.addEventListener('click', event => {
            if (event.target === supportDialog) supportDialog.close();
        });
        supportDialog.addEventListener('close', () => supportDialogTrigger?.focus());
        document.getElementById('information-menu-shop-addresses').addEventListener('click', () => {
            closeInformationMenu();
            shopAddressDialog.showModal();
        });
        shopAddressDialog.querySelector('.process-dialog-close').addEventListener('click', () => shopAddressDialog.close());
        shopAddressDialog.addEventListener('click', event => {
            if (event.target === shopAddressDialog) shopAddressDialog.close();
        });
        shopAddressDialog.addEventListener('close', () => informationMenuToggle.focus());
        processDialog.querySelector('.process-dialog-close').addEventListener('click', () => processDialog.close());
        processDialog.addEventListener('click', event => {
            if (event.target === processDialog) processDialog.close();
        });
        processDialog.addEventListener('close', () => processDialogTrigger?.focus());
        processCarouselTrack.addEventListener('scroll', updateProcessCarousel, { passive: true });
        processPreviousButton.addEventListener('click', () => {
            processCarouselTrack.scrollTo({
                left: ((activeProcessSlide - 1 + processCarouselTrack.children.length) % processCarouselTrack.children.length) * processCarouselTrack.clientWidth,
                behavior: 'instant'
            });
            updateProcessCarousel();
        });
        processNextButton.addEventListener('click', () => {
            processCarouselTrack.scrollTo({
                left: ((activeProcessSlide + 1) % processCarouselTrack.children.length) * processCarouselTrack.clientWidth,
                behavior: 'instant'
            });
            updateProcessCarousel();
        });

        function toggleInformationMenu() {
            const isOpen = informationMenuToggle.getAttribute('aria-expanded') === 'true';
            informationMenuToggle.setAttribute('aria-expanded', String(!isOpen));
            informationMenuToggle.setAttribute('aria-label', isOpen ? 'Open information menu' : 'Close information menu');
            informationMenu.hidden = isOpen;
        }

        function closeInformationMenu() {
            informationMenu.hidden = true;
            informationMenuToggle.setAttribute('aria-expanded', 'false');
            informationMenuToggle.setAttribute('aria-label', 'Open information menu');
        }

        informationMenu.addEventListener('click', event => {
            if (event.target instanceof Element && event.target.closest('a, button')) {
                closeInformationMenu();
            }
        });

        document.addEventListener('click', event => {
            if (!informationMenu.hidden &&
                !informationMenu.contains(event.target) &&
                !informationMenuToggle.contains(event.target)) {
                closeInformationMenu();
            }
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !informationMenu.hidden) {
                closeInformationMenu();
                informationMenuToggle.focus();
            }
        });

        function showTab(name) {
            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.getElementById('tab-' + name).classList.add('active');
            document.querySelector('.tab-btn[data-tab="' + name + '"]')?.classList.add('active');
            document.body.classList.toggle('media-gallery-active', name === 'media');
            window.scrollTo(0, 0);
            if (name === 'models') resizeModelViewers();
            if (name === 'media') {
                startMediaHeroAutoplay();
                requestAnimationFrame(updateAllMediaCarouselButtons);
            } else stopMediaHeroAutoplay();
            mediaCarouselAutoplay.forEach(({ schedule }) => schedule());
            requestAnimationFrame(updateEventRowVisibility);
        }

        const getScrollFadeItems = () => document.querySelectorAll('.event-row, .lead-card, .legacy-card, .media-photo-card');
        const tabBar = document.querySelector('.tab-bar');
        const updateEventRowVisibility = () => {
            const scrollProgress = Math.min(window.scrollY / 240, 1);
            document.documentElement.style.setProperty('--tab-background-opacity', (0.94 - scrollProgress * 0.36).toFixed(3));
            document.documentElement.style.setProperty('--tab-border-opacity', (1 - scrollProgress).toFixed(3));
            getScrollFadeItems().forEach(item => {
                const bounds = item.getBoundingClientRect();
                const isInView = bounds.top < window.innerHeight * 0.9 &&
                    bounds.bottom > window.innerHeight * 0.1;
                item.classList.toggle('is-visible', isInView);
            });
        };
        window.addEventListener('scroll', updateEventRowVisibility, { passive: true });
        window.addEventListener('resize', updateEventRowVisibility);
        updateEventRowVisibility();

        const competitionYearData = [
            { id: '2025-2026', label: '2025-2026', generation: 'D14', photoOrder: [3, 12, 4, 5, 6, 13, 7, 8, 9, 14, 10, 11] },
            {
                id: '2024-2025',
                label: '2024-2025',
                generation: 'D13',
                photoCount: 6,
                additionalPhotos: [
                    { sourceYear: '2025-2026', photoNumber: 1 },
                    { sourceYear: '2025-2026', photoNumber: 2 }
                ]
            },
            { id: '2023-2024', label: '2023-2024', generation: 'D12', photoCount: 5 },
            { id: '2022-2023', label: '2022-2023', generation: 'D11', photoCount: 9 },
            { id: '2021-2022', label: '2021-2022', generation: 'DX', photoCount: 16 },
            { id: '2019-2021', label: '2019-2021', generation: 'D9', photoCount: 8 },
            { id: '2018-2019', label: '2018-2019', generation: 'D8', photoCount: 6 },
            { id: '2016-2017', label: '2016-2017', generation: 'D6', photoCount: 11 },
            { id: '2015-2016', label: '2015-2016', generation: 'D5', photoCount: 8 }
        ].map(({ id, label, generation, photoCount, photoOrder, additionalPhotos = [] }) => {
            const photoReferences = [
                ...additionalPhotos,
                ...Array.from({ length: photoOrder?.length || photoCount }, (_, index) => ({
                    sourceYear: id,
                    photoNumber: photoOrder?.[index] || index + 1
                }))
            ];

            return {
                id,
                label,
                photos: photoReferences.map(({ sourceYear, photoNumber }) => {
                    return {
                        src: `gallery-years/${sourceYear}/photo-${String(photoNumber).padStart(2, '0')}.jpg`,
                        alt: `Osprey Racing ${generation} car in the ${label} season, photo ${photoNumber}`,
                        title: `${label} Competition`
                    };
                })
            };
        });

        const d14TestingPhotos = Array.from({ length: 5 }, (_, index) => {
            const photoNumber = index + 1;
            return {
                src: `OffTrack/Testingdays/D14DataTest${photoNumber}.png`,
                alt: `Osprey Racing D14 testing day photo ${photoNumber}`,
                title: 'D14 Testing Day',
                showCaption: false
            };
        });
        const d13TestingPhotos = Array.from({ length: 4 }, (_, index) => {
            const photoNumber = index + 1;
            return {
                src: `OffTrack/Testingdays/D13Test${photoNumber}.png`,
                alt: `Osprey Racing D13 testing day photo ${photoNumber}`,
                title: 'D13 Brumos Test Day',
                showCaption: false
            };
        });
        const shopPhotos = Array.from({ length: 4 }, (_, index) => {
            const photoNumber = index + 1;
            return {
                src: `OffTrack/Shop/shop${photoNumber}.png`,
                alt: `Osprey Racing at the shop, photo ${photoNumber}`,
                title: 'Shop',
                showCaption: false
            };
        });
        const homecomingPhotos = Array.from({ length: 5 }, (_, index) => {
            const photoNumber = index + 1;
            return {
                src: `OffTrack/Parades/Homecoming${photoNumber}.png`,
                alt: `Osprey Racing at the Homecoming parade, photo ${photoNumber}`,
                title: 'Homecoming',
                showCaption: false
            };
        });
        const driveDayPhotos = Array.from({ length: 5 }, (_, index) => {
            const photoNumber = index + 1;
            return {
                src: `OffTrack/DriveDay/Driveday${photoNumber}.png`,
                alt: `Osprey Racing at Drive Day, photo ${photoNumber}`,
                title: 'Drive Day',
                showCaption: false
            };
        });
        const banquetPhotos = [
            { src: 'gallery-banquet.png', alt: 'Osprey Racing car displayed at the team banquet', title: 'Banquet', showCaption: false },
            ...Array.from({ length: 4 }, (_, index) => {
                const photoNumber = index + 1;
                return {
                    src: `OffTrack/banquet/ban${photoNumber}.png`,
                    alt: `Osprey Racing at the banquet, photo ${photoNumber}`,
                    title: `Banquet ${photoNumber}`,
                    showCaption: false
                };
            })
        ];
        const marketDaysPhotos = Array.from({ length: 4 }, (_, index) => {
            const photoNumber = index + 1;
            return {
                src: `OffTrack/Market/D13Mark${photoNumber}.png`,
                alt: `Osprey Racing at Market Days, photo ${photoNumber}`,
                title: 'Market Days',
                showCaption: false
            };
        });

        const mediaCategories = [
            {
                id: 'competition',
                label: 'Competition',
                subcategories: competitionYearData
            },
            {
                id: 'testing',
                label: 'Testing Days',
                photos: [
                    { src: 'gallery-test-day.png', alt: 'Osprey Racing car during a D14 testing day', title: 'D14 Testing Day' },
                    ...d14TestingPhotos,
                    ...d13TestingPhotos
                ],
                groups: [
                    {
                        id: 'd14-testing',
                        label: 'D14 Data Test',
                        photos: [
                            { src: 'gallery-test-day.png', alt: 'Osprey Racing car during a D14 testing day', title: 'D14 Testing Day', showCaption: false },
                            ...d14TestingPhotos
                        ]
                    },
                    { id: 'd13-testing', label: 'D13 Brumos Test', photos: d13TestingPhotos }
                ]
            },
            {
                id: 'off-track',
                label: 'Off Track Events',
                subcategories: [
                    {
                        id: 'brumos',
                        label: 'Brumos Collection',
                        photos: [
                            { src: 'OffTrack/brumosUnveiling/Unveiling1.png', alt: 'D14 Brumos Unveiling', title: 'D14 Brumos Unveiling', showCaption: false },
                            { src: 'gallery-brumos.png', alt: 'Osprey Racing car displayed at the Brumos Collection', title: 'Brumos Collection', showCaption: false },
                            { src: 'OffTrack/brumosUnveiling/Unveiling2.png', alt: 'D14 Brumos Unveiling', title: 'D14 Brumos Unveiling', showCaption: false },
                            { src: 'OffTrack/brumosUnveiling/Unveiling3.png', alt: 'D14 Brumos Unveiling', title: 'D14 Brumos Unveiling', showCaption: false },
                            { src: 'OffTrack/brumosUnveiling/Unveiling4.png', alt: 'D14 Brumos Unveiling', title: 'D14 Brumos Unveiling', showCaption: false }
                        ]
                    },
                    { id: 'shop', label: 'Shop', photos: shopPhotos },
                    {
                        id: 'parades',
                        label: 'Parades',
                        photos: homecomingPhotos,
                        groups: [
                            { id: 'homecoming-parade', label: 'Homecoming', photos: homecomingPhotos }
                        ]
                    },
                    {
                        id: 'more',
                        label: 'More',
                        subcategories: [
                            { id: 'banquet', label: 'Banquet', photos: banquetPhotos },
                            { id: 'market-days', label: 'Market Days', photos: marketDaysPhotos },
                            { id: 'drive-day', label: 'Drive Day', photos: driveDayPhotos }
                        ]
                    }
                ]
            }
        ];

        const mediaHeroImage = document.getElementById('media-hero-image');
        const mediaHeroCounter = document.getElementById('media-hero-counter');
        const mediaCategoryTabs = document.getElementById('media-category-tabs');
        const mediaSubcategoryTabs = document.getElementById('media-subcategory-tabs');
        const mediaPhotoGrid = document.getElementById('media-photo-grid');
        const mediaEmptyState = document.getElementById('media-empty-state');
        const mediaViewer = document.getElementById('media-viewer');
        const mediaViewerImage = document.getElementById('media-viewer-image');
        const mediaViewerClose = document.querySelector('.media-viewer-close');
        const competitionCategory = mediaCategories[0];
        const competitionYears = competitionCategory.subcategories;
        competitionCategory.subcategories = [
            {
                id: 'all',
                label: 'All',
                photos: competitionYears.flatMap(year => year.photos),
                groups: competitionYears.map(year => ({ id: year.id, label: year.label, photos: year.photos }))
            },
            ...competitionYears
        ];
        let activeMediaCategory = mediaCategories[0];
        let activeMediaSubcategory = activeMediaCategory.subcategories[0];
        let activeMediaNestedSubcategory = null;
        const mediaNestedSubcategoryTabs = document.createElement('div');
        mediaNestedSubcategoryTabs.className = 'media-nested-subcategory-tabs';
        mediaNestedSubcategoryTabs.setAttribute('role', 'group');
        mediaNestedSubcategoryTabs.setAttribute('aria-label', 'More event photo subcategories');
        let mediaHeroPhotos = [];
        let activeMediaHeroPhoto = 0;
        let mediaHeroTimer = null;
        let mediaViewerZoomed = false;

        const allMediaPhotos = mediaCategories.flatMap(category =>
            category.subcategories
                ? category.subcategories
                    .filter(subcategory => subcategory.id !== 'all')
                    .flatMap(subcategory => subcategory.photos)
                : category.photos || []
        );
        mediaHeroPhotos = [
            { src: 'gallery-a.png', alt: 'Osprey Racing D14 car #44 parked on campus', title: 'D14 on Campus' },
            { src: 'gallery-b.png', alt: 'Close-up of an Osprey Racing helmet', title: 'Osprey Racing Helmet' },
            { src: 'gallery-c.png', alt: 'Osprey Racing D14 car #44 in the workshop', title: 'D14 in the Workshop' },
            { src: 'gallery-d.png', alt: 'Osprey Racing D14 car #44 driving on campus', title: 'D14 on Track' },
            { src: 'gallery-e.png', alt: 'Osprey Racing D12 car #99 on course', title: 'D12 on Course' },
            { src: 'gallery-f.png', alt: 'Osprey Racing car displayed at a team event', title: 'Osprey Racing Event' }
        ];

        function setMediaHeroPhoto(index) {
            if (!mediaHeroPhotos.length) return;
            activeMediaHeroPhoto = (index + mediaHeroPhotos.length) % mediaHeroPhotos.length;
            mediaHeroCounter.textContent = `${activeMediaHeroPhoto + 1} ▪ ${mediaHeroPhotos.length}`;
            const photo = mediaHeroPhotos[activeMediaHeroPhoto];
            mediaHeroImage.style.opacity = '0.25';
            const nextImage = new Image();
            nextImage.onload = () => {
                mediaHeroImage.src = mediaUrl(photo.src);
                mediaHeroImage.alt = photo.alt;
                requestAnimationFrame(() => { mediaHeroImage.style.opacity = '1'; });
            };
            nextImage.onerror = () => {
                mediaHeroImage.style.opacity = '1';
                console.error(`Failed to load media gallery photo: ${photo.src}`);
            };
            nextImage.src = mediaUrl(photo.src);
        }

        function startMediaHeroAutoplay() {
            window.clearInterval(mediaHeroTimer);
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            mediaHeroTimer = window.setInterval(() => {
                if (!document.hidden && document.getElementById('tab-media').classList.contains('active')) {
                    setMediaHeroPhoto(activeMediaHeroPhoto + 1);
                }
            }, 5000);
        }

        function stopMediaHeroAutoplay() {
            window.clearInterval(mediaHeroTimer);
            mediaHeroTimer = null;
        }

        function createMediaPhotoCard(photo) {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'media-photo-card';
            card.classList.toggle(
                'is-expanded-portrait',
                activeMediaCategory.id === 'testing' || activeMediaCategory.id === 'off-track'
            );
            card.setAttribute('aria-label', `View photo: ${photo.title}`);
            const image = document.createElement('img');
            image.src = mediaUrl(photo.src);
            image.alt = photo.alt;
            image.loading = 'lazy';
            image.decoding = 'async';
            const classifyPhotoOrientation = () => {
                card.classList.toggle('is-portrait', image.naturalHeight > image.naturalWidth);
            };
            image.addEventListener('load', classifyPhotoOrientation);
            if (image.complete) classifyPhotoOrientation();
            card.appendChild(image);
            if (photo.showCaption !== false) {
                const caption = document.createElement('span');
                caption.className = 'media-photo-caption';
                caption.textContent = photo.title;
                card.appendChild(caption);
            }
            card.addEventListener('click', () => openMediaViewer(photo));
            return card;
        }

        const mediaCarouselAutoplay = new Map();

        function scrollMediaCarousel(carousel, direction) {
            const track = carousel.querySelector('.media-year-carousel-track');
            const maxScroll = track.scrollWidth - track.clientWidth;
            if (maxScroll <= 1) return;

            if (direction > 0 && track.scrollLeft >= maxScroll - 1) {
                track.scrollTo({ left: 0, behavior: 'instant' });
            } else if (direction < 0 && track.scrollLeft <= 1) {
                track.scrollTo({ left: maxScroll, behavior: 'instant' });
            } else {
                track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: 'smooth' });
            }
        }

        function renderMediaPhotoGrid(photos, groups = null) {
            mediaCarouselAutoplay.forEach(({ dispose }) => dispose());
            mediaPhotoGrid.replaceChildren();
            mediaCarouselAutoplay.clear();
            mediaEmptyState.hidden = photos.length > 0;
            if (groups) {
                const usePhotoGrid = activeMediaCategory?.id === 'testing' ||
                    ['testing-days', 'parades'].includes(activeMediaSubcategory?.id);
                groups.forEach(group => {
                    const section = document.createElement('section');
                    section.className = 'media-year-section';

                    const divider = document.createElement('h3');
                    divider.className = 'media-year-divider';
                    divider.dataset.year = group.id;
                    divider.textContent = group.label;
                    divider.id = `media-year-${group.id}`;

                    if (usePhotoGrid) {
                        const photoGrid = document.createElement('div');
                        photoGrid.className = 'media-photo-grid media-year-photo-grid';
                        group.photos.forEach(photo => photoGrid.appendChild(createMediaPhotoCard(photo)));
                        section.append(divider, photoGrid);
                        mediaPhotoGrid.appendChild(section);
                        return;
                    }

                    const carousel = document.createElement('div');
                    carousel.className = 'media-year-carousel';

                    const track = document.createElement('div');
                    track.className = 'media-year-carousel-track';
                    track.tabIndex = 0;
                    track.setAttribute('role', 'region');
                    track.setAttribute('aria-label', `${group.label} photos`);
                    group.photos.forEach(photo => track.appendChild(createMediaPhotoCard(photo)));

                    const previous = document.createElement('button');
                    previous.type = 'button';
                    previous.className = 'media-year-carousel-arrow media-year-carousel-previous';
                    previous.setAttribute('aria-label', `Scroll ${group.label} photos left`);
                    previous.textContent = '‹';

                    const next = document.createElement('button');
                    next.type = 'button';
                    next.className = 'media-year-carousel-arrow media-year-carousel-next';
                    next.setAttribute('aria-label', `Scroll ${group.label} photos right`);
                    next.textContent = '›';

                    previous.addEventListener('click', () => scrollMediaCarousel(carousel, -1));
                    next.addEventListener('click', () => scrollMediaCarousel(carousel, 1));
                    track.addEventListener('scroll', () => updateMediaCarouselButtons(carousel), { passive: true });

                    carousel.append(previous, track, next);
                    section.append(divider, carousel);
                    mediaPhotoGrid.appendChild(section);
                    updateMediaCarouselButtons(carousel);

                    let isVisible = false;
                    let isFocused = false;
                    let isPointerDown = false;
                    let autoScrollTimer = null;
                    const scheduleAutoScroll = () => {
                        window.clearTimeout(autoScrollTimer);
                        if (!isVisible || isFocused || isPointerDown ||
                            !document.getElementById('tab-media').classList.contains('active') ||
                            window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                        autoScrollTimer = window.setTimeout(() => {
                            scrollMediaCarousel(carousel, 1);
                            scheduleAutoScroll();
                        }, 5000);
                    };
                    const observer = new IntersectionObserver(entries => {
                        isVisible = entries.some(entry => entry.isIntersecting);
                        scheduleAutoScroll();
                    });
                    observer.observe(carousel);
                    track.addEventListener('wheel', scheduleAutoScroll, { passive: true });
                    carousel.addEventListener('pointerenter', scheduleAutoScroll);
                    carousel.addEventListener('pointerleave', scheduleAutoScroll);
                    carousel.addEventListener('pointerdown', () => {
                        isPointerDown = true;
                        scheduleAutoScroll();
                    });
                    carousel.addEventListener('pointerup', () => {
                        isPointerDown = false;
                        scheduleAutoScroll();
                    });
                    carousel.addEventListener('focusin', () => {
                        isFocused = true;
                        scheduleAutoScroll();
                    });
                    carousel.addEventListener('focusout', event => {
                        if (!carousel.contains(event.relatedTarget)) {
                            isFocused = false;
                            scheduleAutoScroll();
                        }
                    });
                    mediaCarouselAutoplay.set(carousel, {
                        schedule: scheduleAutoScroll,
                        dispose: () => {
                            window.clearTimeout(autoScrollTimer);
                            observer.disconnect();
                        }
                    });
                });
            } else {
                photos.forEach(photo => mediaPhotoGrid.appendChild(createMediaPhotoCard(photo)));
            }
            requestAnimationFrame(updateEventRowVisibility);
        }

        function updateMediaCarouselButtons(carousel) {
            const track = carousel.querySelector('.media-year-carousel-track');
            const previous = carousel.querySelector('.media-year-carousel-previous');
            const next = carousel.querySelector('.media-year-carousel-next');
            const maxScroll = track.scrollWidth - track.clientWidth;
            previous.disabled = next.disabled = maxScroll <= 1;
        }

        function updateAllMediaCarouselButtons() {
            mediaPhotoGrid.querySelectorAll('.media-year-carousel').forEach(updateMediaCarouselButtons);
        }

        window.addEventListener('resize', updateAllMediaCarouselButtons);

        function selectMediaSubcategory(subcategory) {
            activeMediaSubcategory = subcategory;
            activeMediaNestedSubcategory = null;
            setActiveMediaSubcategory(subcategory.id);
            mediaNestedSubcategoryTabs.replaceChildren();
            if (subcategory.subcategories) {
                subcategory.subcategories.forEach((nestedSubcategory, index) => {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'media-tab-button';
                    button.dataset.nestedSubcategory = nestedSubcategory.id;
                    button.setAttribute('aria-selected', String(index === 0));
                    button.textContent = nestedSubcategory.label;
                    button.addEventListener('click', () => {
                        activeMediaNestedSubcategory = nestedSubcategory;
                        mediaNestedSubcategoryTabs.querySelectorAll('.media-tab-button').forEach(tab => {
                            tab.setAttribute('aria-selected', String(tab === button));
                        });
                        renderMediaPhotoGrid(nestedSubcategory.photos);
                    });
                    mediaNestedSubcategoryTabs.appendChild(button);
                });
                mediaSubcategoryTabs.appendChild(mediaNestedSubcategoryTabs);
                activeMediaNestedSubcategory = subcategory.subcategories[0];
                renderMediaPhotoGrid(activeMediaNestedSubcategory.photos);
                return;
            }
            mediaNestedSubcategoryTabs.remove();
            renderMediaPhotoGrid(subcategory.photos, subcategory.groups || null);
        }

        function setActiveMediaSubcategory(id) {
            activeMediaSubcategory = activeMediaCategory.subcategories.find(item => item.id === id) || activeMediaSubcategory;
            mediaSubcategoryTabs.querySelectorAll('.media-tab-button').forEach(button => {
                button.setAttribute('aria-selected', String(button.dataset.subcategory === id));
            });
        }

        function scrollToCompetitionSection(id) {
            const target = id === 'all'
                ? mediaPhotoGrid
                : mediaPhotoGrid.querySelector(`.media-year-divider[data-year="${id}"]`);
            if (!target) return;
            const stickyOffset = tabBar.getBoundingClientRect().height +
                mediaSubcategoryTabs.getBoundingClientRect().height + 12;
            const top = window.scrollY + target.getBoundingClientRect().top - stickyOffset;
            window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
        }

        function updateActiveCompetitionYear() {
            if (activeMediaCategory.id !== 'competition' || !activeMediaSubcategory) return;

            const stickyOffset = tabBar.getBoundingClientRect().height +
                mediaSubcategoryTabs.getBoundingClientRect().height + 12;
            const firstYear = mediaPhotoGrid.querySelector('.media-year-divider');
            if (!firstYear || mediaPhotoGrid.getBoundingClientRect().top > stickyOffset) {
                setActiveMediaSubcategory('all');
                return;
            }

            let activeYear = 'all';
            mediaPhotoGrid.querySelectorAll('.media-year-divider').forEach(divider => {
                if (divider.getBoundingClientRect().top <= stickyOffset) activeYear = divider.dataset.year;
            });
            setActiveMediaSubcategory(activeYear);
        }

        window.addEventListener('scroll', updateActiveCompetitionYear, { passive: true });
        window.addEventListener('resize', updateActiveCompetitionYear);

        function selectMediaCategory(category) {
            activeMediaCategory = category;
            mediaCategoryTabs.querySelectorAll('.media-tab-button').forEach(button => {
                button.setAttribute('aria-selected', String(button.dataset.category === category.id));
            });
            mediaSubcategoryTabs.classList.toggle('is-sticky', category.id === 'competition');
            mediaSubcategoryTabs.replaceChildren();
            activeMediaNestedSubcategory = null;
            if (category.subcategories) {
                category.subcategories.forEach((subcategory, index) => {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'media-tab-button';
                    button.dataset.subcategory = subcategory.id;
                    button.setAttribute('aria-selected', String(index === 0));
                    button.textContent = subcategory.label;
                    button.addEventListener('click', () => {
                        if (category.id === 'competition') {
                            setActiveMediaSubcategory(subcategory.id);
                            scrollToCompetitionSection(subcategory.id);
                        } else if (
                            subcategory.subcategories &&
                            activeMediaSubcategory === subcategory &&
                            mediaNestedSubcategoryTabs.isConnected
                        ) {
                            mediaNestedSubcategoryTabs.remove();
                            activeMediaNestedSubcategory = null;
                            renderMediaPhotoGrid([]);
                            mediaEmptyState.hidden = true;
                        } else {
                            selectMediaSubcategory(subcategory);
                        }
                    });
                    mediaSubcategoryTabs.appendChild(button);
                });
                selectMediaSubcategory(category.subcategories[0]);
            } else {
                activeMediaSubcategory = null;
                mediaSubcategoryTabs.replaceChildren();
                renderMediaPhotoGrid(category.photos || [], category.groups || null);
            }
        }

        mediaCategories.forEach((category, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'media-tab-button';
            button.dataset.category = category.id;
            button.setAttribute('aria-selected', String(index === 0));
            button.textContent = category.label;
            button.addEventListener('click', () => selectMediaCategory(category));
            mediaCategoryTabs.appendChild(button);
        });
        setMediaHeroPhoto(0);
        selectMediaCategory(activeMediaCategory);

        function openMediaViewer(photo) {
            mediaViewerImage.classList.remove('is-zoomed');
            mediaViewerZoomed = false;
            mediaViewerImage.src = mediaUrl(photo.src);
            mediaViewerImage.alt = photo.alt;
            mediaViewer.showModal();
        }

        function closeMediaViewer() {
            mediaViewerImage.classList.remove('is-zoomed');
            mediaViewerZoomed = false;
            mediaViewer.close();
        }

        document.querySelector('.media-hero-previous').addEventListener('click', () => {
            setMediaHeroPhoto(activeMediaHeroPhoto - 1);
        });
        document.querySelector('.media-hero-next').addEventListener('click', () => {
            setMediaHeroPhoto(activeMediaHeroPhoto + 1);
        });

        mediaViewerClose.addEventListener('click', closeMediaViewer);
        mediaViewerImage.addEventListener('click', event => {
            event.stopPropagation();
            mediaViewerZoomed = !mediaViewerZoomed;
            mediaViewerImage.classList.toggle('is-zoomed', mediaViewerZoomed);
        });
        mediaViewer.addEventListener('click', event => {
            if (mediaViewerZoomed) {
                mediaViewerZoomed = false;
                mediaViewerImage.classList.remove('is-zoomed');
                return;
            }
            if (event.target === mediaViewer) closeMediaViewer();
        });

        const legacyGrid = document.getElementById('legacy-grid');
        const legacyDialog = document.getElementById('legacy-dialog');
        const legacyDialogTitle = document.getElementById('legacy-dialog-title');
        const legacyDialogYear = document.getElementById('legacy-dialog-year');
        const legacyDialogSummary = document.getElementById('legacy-dialog-summary');
        const legacyDialogCover = document.getElementById('legacy-dialog-cover');
        const legacyLeadGrid = document.getElementById('legacy-lead-grid');
        const legacyMemberGrid = document.getElementById('legacy-member-grid');
        const legacyLeadsTitle = document.getElementById('legacy-leads-title');
        const legacyCreditsTrigger = document.getElementById('legacy-credits-trigger');
        const legacyCreditsPopout = document.getElementById('legacy-credits-popout');
        const legacyCreditsClose = document.getElementById('legacy-credits-close');
        let legacyDialogTrigger = null;

        const closeLegacyCredits = () => {
            legacyCreditsPopout.hidden = true;
            legacyCreditsTrigger.setAttribute('aria-expanded', 'false');
            legacyCreditsTrigger.focus();
        };

        legacyCreditsTrigger.addEventListener('click', () => {
            if (!legacyCreditsPopout.hidden) {
                closeLegacyCredits();
                return;
            }
            legacyCreditsPopout.hidden = false;
            legacyCreditsTrigger.setAttribute('aria-expanded', 'true');
            legacyCreditsClose.focus();
        });
        legacyCreditsClose.addEventListener('click', closeLegacyCredits);
        legacyCreditsPopout.addEventListener('keydown', event => {
            if (event.key === 'Escape') closeLegacyCredits();
        });
        document.addEventListener('click', event => {
            if (!legacyCreditsPopout.hidden &&
                !legacyCreditsPopout.contains(event.target) &&
                !legacyCreditsTrigger.contains(event.target)) {
                legacyCreditsPopout.hidden = true;
                legacyCreditsTrigger.setAttribute('aria-expanded', 'false');
            }
        });

        const legacyAlumniImageUrl = path =>
            `${CLOUDFLARE_R2_BASE_URL}/ospreyMembers/${path.split('/').map(encodeURIComponent).join('/')}`;

        const legacyAlumniFolders = {
            SwoopDie: {
                folder: 'Swoopdie memeber',
                files: [
                    'Cutler_Littleton.png',
                    'Jacob_Bateh.png',
                    'Jared_Kantar.png',
                    'Jessica_Byrd.png',
                    'Joe_Chvala.png',
                    'Miranda_Johanning.png',
                    'Ray_Szutak.png',
                    'Rick_Fletcher.png'
                ]
            },
            D2: {
                folder: 'D2 members',
                files: [
                    'Aleksandr_Gutorov.png',
                    'Beau_Fordham.png',
                    'Ben_Witten.png',
                    'Chase_K.png',
                    'Coulter_Fordham.png',
                    'Daniel_Stephens.png',
                    'Denny_Driscoll.png',
                    'Garth_Sangree.png',
                    'Jacob_Batch.png',
                    'Jessica_Byrd.png',
                    'Jimmy_Beeler.png',
                    'Lyle_Josey.png',
                    'Mark_Sobretodo.png',
                    'Michael_McCollum.png',
                    'Nathan_Landy.png',
                    'Ricky_Fletcher.png',
                    'Roy_Szutak.png',
                    'Tuan_Kiet_Tran.png'
                ]
            },
            D3: {
                folder: 'D3 Members',
                files: [
                    'Aleksandr_Gutorov.png',
                    'Anthony_Timpanaro.png',
                    'Beau_Fordham.png',
                    'Colleen_Koeppen.png',
                    'Daniel_Stepehens.png',
                    'Erwin_Duran.png',
                    'Jason_Binder.png',
                    'Ju_John_Kuo.png',
                    'Lyle_Josey.png',
                    'Mark_Sobretodo.png',
                    'Michael_McCallum.png',
                    'Nathan_Landy.png',
                    'Nick_Squillace.png',
                    'Samantha_Delgado.png',
                    'Sky_Squillace.png',
                    'Tuan_Kiet_Tran.png'
                ]
            },
            D6: {
                folder: 'D6 members',
                files: [
                    'Albin_Alex.png',
                    'Hunter_Barkentin.png',
                    'Palmer_Frye.png',
                    'Peter_Bohn.png',
                    'Quinn_Howington.png'
                ]
            },
            DX: {
                folder: 'DX members',
                files: [
                    'Austin_McCright.png',
                    'Christian_Ventouras.png',
                    'Max_Freitag.png',
                    'Nathan_Stratton.png',
                    'Nic_Salzwedel.png',
                    'Tony_Mendoza.png'
                ]
            },
            D13: {
                folder: 'D13 Members',
                files: [
                    'Hunter_Ford.png',
                    'Mason_Lovelace.png',
                    'Max_Hoffmann.png',
                    'Nathan_Stratton.png',
                    'Owen_Shell.png',
                    'Tip_Ralston.png',
                    'Zach_Lister.png'
                ]
            },
            D14: {
                folder: 'D14 members',
                files: [
                    'Alex_Skigen.png',
                    'Gavin_Godwin.png',
                    'Harrison_Sparaco.png',
                    'Isaac_Montes.png',
                    'Jackson_Shirey.png',
                    'Jackson_Thomas.png',
                    'Owen_Shell.png',
                    'Tyler_Hall.png',
                    'Vlad_Crisan.png',
                    'Zach_Lister.png'
                ]
            }
        };

        const legacyAlumniDetails = {
            D2: {
                order: ['Jacob Bateh', 'Ben Witten', 'Roy Szutak'],
                profiles: {
                    'Jacob Bateh': { position: 'President' },
                    'Ben Witten': { position: 'Treasurer' },
                    'Roy Szutak': { position: 'Captain' }
                }
            },
            D3: {
                order: [
                    'Michael McCallum',
                    'Tuan-Kiet Tran',
                    'Beau Fordham',
                    'Daniel Stepehens',
                    'Jason Binder',
                    'Mark Sobretodo',
                    'Lyle Josey',
                    'Aleksandr Gutorov',
                    'Erwin Duran',
                    'Nathan Landy',
                    'Nick Squillace',
                    'Sky Squillace',
                    'Ju-John Kuo',
                    'Colleen Koeppen',
                    'Samantha Delgado',
                    'Anthony Timpanaro'
                ],
                profiles: {
                    'Michael McCallum': {
                        position: 'President',
                        vehicleSystem: 'Aerodynamics',
                        major: 'Mechanical Engineering'
                    },
                    'Tuan Kiet Tran': {
                        name: 'Tuan-Kiet Tran',
                        position: 'Vice-President',
                        vehicleSystem: 'Wheel Package',
                        major: 'Mechanical Engineering'
                    },
                    'Beau Fordham': {
                        position: 'Captain',
                        vehicleSystem: 'Cooling and Suspension',
                        major: 'Mechanical Engineering'
                    },
                    'Daniel Stepehens': {
                        position: 'Public Relations',
                        vehicleSystem: 'Cooling and Lubrication',
                        major: 'Mechanical Engineering'
                    },
                    'Jason Binder': {
                        position: 'Treasurer',
                        vehicleSystem: 'Ergonomics',
                        major: 'Mechanical Engineering'
                    },
                    'Mark Sobretodo': {
                        position: 'Secretary',
                        vehicleSystem: 'Aerodynamics',
                        major: 'Mechanical Engineering'
                    },
                    'Lyle Josey': {
                        vehicleSystem: 'Electrical',
                        major: 'Electrical Engineering'
                    },
                    'Aleksandr Gutorov': { vehicleSystem: 'Powertrain', major: 'Mechanical Engineering' },
                    'Erwin Duran': { vehicleSystem: 'Cooling and Ergonomics', major: 'Mechanical Engineering' },
                    'Nathan Landy': { vehicleSystem: 'Powertrain and Aerodynamics', major: 'Mechanical Engineering' },
                    'Nick Squillace': { vehicleSystem: 'Ergonomics', major: 'Mechanical Engineering' },
                    'Sky Squillace': { vehicleSystem: 'Chassis and Ergonomics', major: 'Mechanical Engineering' },
                    'Ju John Kuo': {
                        name: 'Ju-John Kuo',
                        vehicleSystem: 'Ergonomics and Powertrain',
                        major: 'Mechanical Engineering'
                    },
                    'Colleen Koeppen': { vehicleSystem: 'Cooling', major: 'Mechanical Engineering' },
                    'Samantha Delgado': { vehicleSystem: 'Powertrain', major: 'Mechanical Engineering' },
                    'Anthony Timpanaro': { vehicleSystem: 'Aerodynamics', major: 'Mechanical Engineering' }
                }
            },
            D6: {
                order: ['Peter Bohn', 'Albin Alex', 'Hunter Barkentin', 'Quinn Howington', 'Palmer Frye'],
                profiles: {
                    'Peter Bohn': { position: 'President' },
                    'Albin Alex': { position: 'Vice President' },
                    'Hunter Barkentin': { position: 'Captain' },
                    'Quinn Howington': { position: 'Treasurer' },
                    'Palmer Frye': { position: 'Public Relations' }
                }
            },
            DX: {
                order: [
                    'Nathan Stratton',
                    'Christian Ventouras',
                    'Nic Salzwedel',
                    'Max Freitag',
                    'Austin McCright',
                    'Tony Mendoza'
                ],
                profiles: {
                    'Nathan Stratton': { position: 'Captain' },
                    'Christian Ventouras': { position: 'President' },
                    'Nic Salzwedel': { position: 'Public Relations' },
                    'Max Freitag': { position: 'Chassis Lead' },
                    'Austin McCright': { position: 'Powertrain Lead' },
                    'Tony Mendoza': { position: 'Electrical Lead' }
                }
            },
            D13: {
                order: [
                    'Nathan Stratton',
                    'Tip Ralston',
                    'Hunter Ford',
                    'Owen Shell',
                    'Zach Lister',
                    'Max Hoffmann',
                    'Mason Lovelace'
                ],
                profiles: {
                    'Nathan Stratton': { position: 'Captain', major: 'Advanced Manufacturing' },
                    'Tip Ralston': { position: 'President', major: 'Mechanical Engineering' },
                    'Hunter Ford': { position: 'Data Acq. Lead', major: 'Computer Science' },
                    'Owen Shell': { position: 'Public Relations', major: 'Mechanical Engineering' },
                    'Zach Lister': { position: 'Powertrain Lead', major: 'Mechanical Engineering' },
                    'Max Hoffmann': { position: 'Treasurer', major: 'Accounting' },
                    'Mason Lovelace': { position: 'Chassis Lead', major: 'Mechanical Engineering' }
                }
            },
            D14: {
                order: [
                    'Owen Shell',
                    'Alex Skigen',
                    'Jackson Shirey',
                    'Harrison Sparaco',
                    'Zach Lister',
                    'Jackson Thomas',
                    'Gavin Godwin',
                    'Isaac Montes',
                    'Tyler Hall',
                    'Vlad Crisan'
                ],
                profiles: {
                    'Owen Shell': { position: 'Captain', major: 'Physics/Mechanical Engineering' },
                    'Alex Skigen': { position: 'President', major: 'Advanced Manufacturing Engineering' },
                    'Jackson Shirey': { position: 'Treasurer', major: 'Business Administration' },
                    'Harrison Sparaco': { position: 'Public Relations', major: 'Advertising' },
                    'Zach Lister': { position: 'Powertrain Lead', major: 'Mechanical Engineering' },
                    'Jackson Thomas': { position: 'Chassis Lead', major: 'Mechanical Engineering' },
                    'Gavin Godwin': { position: 'Composites Lead', major: 'Advanced Manufacturing Engineering' },
                    'Isaac Montes': { position: 'Aerodynamics Lead', major: 'Mechanical Engineering' },
                    'Tyler Hall': { position: 'Electrical Co-Lead', major: 'Mechanical Engineering' },
                    'Vlad Crisan': { position: 'Electrical Co-Lead', major: 'Electrical Engineering' }
                }
            }
        };

        // Add generation photos, summaries, and alumni to this list as they become available.
        const legacyCars = [
            {
                name: 'SwoopDie',
                year: '2011-2012',
                cover: 'swoopdie-legacy-cover.png',
                tagline: 'Where it All Began.',
                summary: 'Where it All Began.',
                leaders: [
                    { name: 'Justin Tussey', role: 'Founder', image: 'Justin Tussey.png' },
                    { name: 'Casey Foster', role: 'Captain', image: 'Casey Foster.png' }
                ],
                members: [
                    { name: 'Ben Witten', role: 'Team member', image: 'ben.png' },
                    { name: 'Alexandr Gutoray', role: 'Team member', image: 'Aleksander.png' },
                    { name: 'Danny Driscoll', role: 'Team member', image: 'Danny.png' },
                    { name: 'Evan Hathaway', role: 'Team member', image: 'Evan.png' }
                ]
            },
            { name: 'D2', year: '2012-2013', cover: 'legacy-d2.png' },
            { name: 'D3', year: '2013-2014', cover: 'legacy-d3.png' },
            { name: 'D4', year: '2014-2015', cover: 'legacy-d4.png', coverPopout: true, photoOnly: true },
            { name: 'D5', year: '2015-2016', cover: 'legacy-d5.png', coverPopout: true, photoOnly: true },
            { name: 'D6', year: '2016-2017', cover: 'legacy-d6.png' },
            { name: 'D7', year: '2017-2018', cover: 'legacy-d7.png', coverPopout: true, photoOnly: true },
            { name: 'D8', year: '2018-2019', cover: 'legacy-d8.png', coverPopout: true, photoOnly: true },
            { name: 'D9', year: '2019-2021', cover: 'd9-cover.png', coverPopout: true, photoOnly: true },
            { name: 'DX', year: '2021-2022', cover: 'legacy-dx.png' },
            {
                name: 'D11',
                year: '2022-2023',
                cover: 'legacy-d11.png',
                coverPopout: true,
                summary: 'The D11 team and the people behind its design.',
                leaders: [
                    { name: 'Shane Donally', role: 'Captain' },
                    { name: 'Max Hoffmann', role: 'President' },
                    { name: 'Christian Venturenze', role: 'Chassis' },
                    { name: 'Max Freitag', role: 'Aero' },
                    { name: 'Zach Lister', role: 'Powertrain' },
                    { name: 'Tony Mendoza', role: 'Electrical' },
                    { name: 'Mason Lovelace', role: 'PR' },
                    { name: 'Julian Newmen', role: 'Treasurer' }
                ],
                members: []
            },
            {
                name: 'D12',
                year: '2023-2024',
                cover: 'legacy-d12.png',
                coverPopout: true,
                summary: 'The D12 team and the people behind its design.',
                leaders: [
                    { name: 'Zach Lister', role: 'Captain' },
                    { name: 'Tip Ralston', role: 'President' },
                    { name: 'Nathan Stratton', role: 'Powertrain' },
                    { name: 'Max Freitag', role: 'Aero' },
                    { name: 'Von Wilhit', role: 'Chassis' },
                    { name: 'Owen Shell', role: 'PR' },
                    { name: 'Parker Rossman', role: 'Treasurer' },
                    { name: 'N/A', role: 'Electrical (my man dipped)' }
                ],
                members: []
            },
            { name: 'D13', year: '2024-2025', cover: 'legacy-d13.png' },
            { name: 'D14', year: '2025-2026', cover: 'd14-cover.png' }
        ];

        legacyCars.forEach(car => {
            const alumniFolder = legacyAlumniFolders[car.name];
            if (!alumniFolder) return;

            const details = legacyAlumniDetails[car.name] || { order: [], profiles: {} };
            const alumniProfiles = alumniFolder.files.map(filename => {
                const fileName = car.name === 'D2' && filename === 'Jacob_Batch.png'
                    ? 'Jacob Bateh'
                    : filename.replace(/\.[^.]+$/, '').replace(/_/g, ' ');
                const profile = details.profiles[fileName] || {};
                return {
                    name: profile.name || fileName,
                    alumniImagePath: `${alumniFolder.folder}/${filename}`,
                    position: profile.position || '',
                    vehicleSystem: profile.vehicleSystem || '',
                    major: profile.major || ''
                };
            });
            const order = new Map(details.order.map((name, index) => [name, index]));
            alumniProfiles.sort((a, b) =>
                (order.get(a.name) ?? Number.MAX_SAFE_INTEGER) -
                (order.get(b.name) ?? Number.MAX_SAFE_INTEGER)
            );
            if (car.name === 'D2' || car.name === 'D3') {
                car.leaders = [
                    ...(car.leaders || []),
                    ...alumniProfiles.filter(person => person.position)
                ];
                car.members = [
                    ...(car.members || []).filter(Boolean),
                    ...alumniProfiles.filter(person => !person.position)
                ];
            } else {
                car.members = [...(car.members || []).filter(Boolean), ...alumniProfiles];
            }
        });

        const createLegacyPerson = person => {
            if (!person) {
                const placeholder = document.createElement('div');
                placeholder.className = 'legacy-person-empty';
                placeholder.textContent = 'Future alumni entry';
                return placeholder;
            }

            const card = document.createElement('article');
            card.className = 'legacy-person';
            if (person.alumniImagePath || person.image) {
                const image = document.createElement('img');
                image.src = person.alumniImagePath
                    ? legacyAlumniImageUrl(person.alumniImagePath)
                    : mediaUrl(person.image);
                image.alt = person.name;
                image.loading = 'lazy';
                image.decoding = 'async';
                card.appendChild(image);
            } else {
                card.classList.add('legacy-person-text-only');
            }
            const positionLabel = person.position || (person.role !== 'Team member' ? person.role : '');
            if (positionLabel) {
                const positionBadge = document.createElement('span');
                positionBadge.className = 'legacy-person-position';
                positionBadge.textContent = positionLabel;
                card.appendChild(positionBadge);
            }
            const copy = document.createElement('div');
            copy.className = 'legacy-person-copy';
            const name = document.createElement('span');
            name.className = 'legacy-person-name';
            name.textContent = person.name;
            copy.appendChild(name);
            if (person.role === 'Team member') {
                const role = document.createElement('span');
                role.className = 'legacy-person-role';
                role.textContent = person.role;
                copy.appendChild(role);
            }
            if (person.vehicleSystem) {
                const vehicleSystem = document.createElement('span');
                vehicleSystem.className = 'legacy-person-role';
                vehicleSystem.textContent = `Vehicle system: ${person.vehicleSystem}`;
                copy.appendChild(vehicleSystem);
            }
            if (person.major) {
                const major = document.createElement('span');
                major.className = 'legacy-person-role';
                major.textContent = `Major: ${person.major}`;
                copy.appendChild(major);
            }
            card.appendChild(copy);
            return card;
        };

        const openLegacyDialog = (car, trigger) => {
            legacyDialogTrigger = trigger;
            legacyDialog.classList.toggle('photo-only', Boolean(car.photoOnly));
            legacyDialogTitle.textContent = car.name;
            legacyDialogYear.textContent = car.year;
            legacyDialogSummary.textContent = car.summary || 'More history and alumni details coming soon.';
            legacyDialogSummary.hidden = Boolean(car.photoOnly);
            legacyDialogCover.hidden = !car.coverPopout;
            if (car.coverPopout) {
                legacyDialogCover.src = mediaUrl(car.cover);
                legacyDialogCover.alt = `${car.name} cover photo`;
            } else {
                legacyDialogCover.removeAttribute('src');
                legacyDialogCover.alt = '';
            }
            legacyLeadsTitle.textContent = car.name === 'SwoopDie' ? 'Founders and Team Leads' : 'Team Leads';
            legacyLeadGrid.replaceChildren();
            legacyMemberGrid.replaceChildren();

            const leaders = car.leaders || [];
            leaders.forEach(person => legacyLeadGrid.appendChild(createLegacyPerson(person)));
            legacyLeadGrid.closest('section').hidden = car.photoOnly || leaders.length === 0;

            const members = car.members || Array(12).fill(null);
            members.forEach(person => legacyMemberGrid.appendChild(createLegacyPerson(person)));
            legacyMemberGrid.closest('section').hidden = car.photoOnly || members.length === 0;
            legacyDialog.showModal();
        };

        legacyCars.forEach(car => {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'legacy-card';
            card.setAttribute('aria-label', `Open ${car.name}, ${car.year}`);
            const image = document.createElement('img');
            image.className = 'legacy-card-image';
            image.src = mediaUrl(car.cover);
            image.alt = `${car.name} Formula SAE car`;
            image.loading = 'lazy';
            image.decoding = 'async';
            const copy = document.createElement('span');
            copy.className = 'legacy-card-copy';
            const name = document.createElement('span');
            name.className = 'legacy-card-title';
            name.textContent = car.name;
            const year = document.createElement('span');
            year.className = 'legacy-card-year';
            year.textContent = car.year;
            copy.append(name, year);
            if (car.tagline) {
                const tagline = document.createElement('span');
                tagline.className = 'legacy-card-tagline';
                tagline.textContent = car.tagline;
                copy.appendChild(tagline);
            }
            card.append(image, copy);
            card.addEventListener('click', () => openLegacyDialog(car, card));
            legacyGrid.appendChild(card);
        });

        legacyDialog.querySelector('.legacy-dialog-close').addEventListener('click', () => legacyDialog.close());
        legacyDialog.addEventListener('click', event => {
            if (event.target === legacyDialog) legacyDialog.close();
        });
        legacyDialog.addEventListener('close', () => legacyDialogTrigger?.focus());

        const carGrid = document.getElementById('car-grid');
        const carDetail = document.getElementById('car-detail');
        const carDetailTitle = document.getElementById('car-detail-title');
        const carDetailContent = document.getElementById('car-detail-content');
        const carDetailGallery = document.getElementById('car-detail-gallery');
        const carResultsHeading = document.getElementById('car-results-heading');
        const carDetailNote = document.getElementById('car-detail-note');
        const carDetailFootnote = document.getElementById('car-detail-footnote');
        const carSpecs = document.getElementById('car-specs');
        let selectedCarId = null;
        const carModels = Array.from({ length: 15 }, (_, index) => `D${15 - index}`);

        // Add or edit each car's thumbnail, gallery, and specifications here.
        const carDetails = {
            D14: {
                thumbnail: 'OspreyRacingCars/d14-home.png',
                zoomThumbnail: true,
                photos: [],
                resultHeading: '2026 Formula SAE Results · #44',
                specs: [
                    { label: 'Overall', value: '59 / 111' },
                    { label: 'Cost Score', value: '69.8 / 100' },
                    { label: 'Presentation Score', value: '18.7 / 75' },
                    { label: 'Design Score', value: '40.0 / 150' },
                    { label: 'Acceleration Score', value: '65.2 / 100' },
                    { label: 'Skidpad Score', value: '25.4 / 75' },
                    { label: 'Autocross Score', value: '64.5 / 125' },
                    { label: 'Endurance Score', value: '12.0 / 275' },
                    { label: 'Efficiency Score', value: '0.0 / 100' },
                    { label: 'Total Score', value: '295.6 / 1000', highlight: true }
                ]
            },
            D13: {
                thumbnail: 'OspreyRacingCars/d13-car.png',
                photos: [],
                resultHeading: '2025 Formula SAE Results · #77',
                specs: [
                    { label: 'Overall', value: '41 / 106' },
                    { label: 'Cost Score', value: '61.0 / 100' },
                    { label: 'Presentation Score', value: '51.3 / 75' },
                    { label: 'Design Score', value: '75.0 / 150' },
                    { label: 'Acceleration Score', value: '37.3 / 100' },
                    { label: 'Skidpad Score', value: '37.2 / 75' },
                    { label: 'Autocross Score', value: '67.3 / 125' },
                    { label: 'Endurance Score', value: '98.6 / 275' },
                    { label: 'Efficiency Score', value: '26.4 / 100' },
                    { label: 'Total Score', value: '454.1 / 1000', highlight: true }
                ],
                footnote: 'Placed 1st among all public universities in Florida.'
            },
            D12: {
                thumbnail: 'OspreyRacingCars/d12-car.png',
                photos: [],
                resultHeading: '2024 Formula SAE Results · #99',
                specs: [
                    { label: 'Overall', value: '41 / 108' },
                    { label: 'Cost Score', value: '80.1 / 100' },
                    { label: 'Presentation Score', value: '44.6 / 75' },
                    { label: 'Design Score', value: '70.0 / 150' },
                    { label: 'Acceleration Score', value: '63.6 / 100' },
                    { label: 'Skidpad Score', value: '54.3 / 75' },
                    { label: 'Autocross Score', value: '74.5 / 125' },
                    { label: 'Endurance Score', value: '20.0 / 275' },
                    { label: 'Efficiency Score', value: '18.3 / 100' },
                    { label: 'Total Score', value: '425.3 / 1000', highlight: true }
                ]
            },
            D11: {
                thumbnail: 'OspreyRacingCars/d11-car.png',
                photos: [],
                resultHeading: '2023 Formula SAE Results · #49',
                specs: [
                    { label: 'Overall', value: '75 / 114' },
                    { label: 'Cost Score', value: '62.9 / 100' },
                    { label: 'Presentation Score', value: '34.7 / 75' },
                    { label: 'Design Score', value: '70.0 / 150' },
                    { label: 'Acceleration Score', value: '4.5 / 100' },
                    { label: 'Skidpad Score', value: '26.5 / 75' },
                    { label: 'Autocross Score', value: '40.3 / 125' },
                    { label: 'Endurance Score', value: '8.0 / 275' },
                    { label: 'Efficiency Score', value: '0.0 / 100' },
                    { label: 'Total Score', value: '246.8 / 1000', highlight: true }
                ]
            },
            D3: {
                thumbnail: 'OspreyRacingCars/d3-car.png',
                photos: [],
                resultHeading: '2014 Formula SAE Results · #52',
                specs: [
                    { label: 'Overall', value: '82 / 107' },
                    { label: 'Cost Score', value: '63.9 / 100' },
                    { label: 'Presentation Score', value: '62.9 / 75' },
                    { label: 'Design Score', value: '60.0 / 150' },
                    { label: 'Acceleration Score', value: '0.0 / 100' },
                    { label: 'Skidpad Score', value: '0.0 / 75' },
                    { label: 'Autocross Score', value: '7.5 / 125' },
                    { label: 'Endurance Score', value: '10.0 / 275' },
                    { label: 'Efficiency Score', value: '0.0 / 100' },
                    { label: 'Total Score', value: '204.3 / 1000', highlight: true }
                ]
            },
            D4: {
                thumbnail: 'OspreyRacingCars/d4-car.png',
                photos: [],
                resultHeading: '2015 Formula SAE Results · #36',
                specs: [
                    { label: 'Overall', value: '60 / 109' },
                    { label: 'Cost Score', value: '64.7 / 100' },
                    { label: 'Presentation Score', value: '39.8 / 75' },
                    { label: 'Design Score', value: '85.0 / 150' },
                    { label: 'Acceleration Score', value: '28.0 / 100' },
                    { label: 'Skidpad Score', value: '2.5 / 75' },
                    { label: 'Autocross Score', value: '55.8 / 125' },
                    { label: 'Endurance Score', value: '9.0 / 275' },
                    { label: 'Efficiency Score', value: '0.0 / 100' },
                    { label: 'Total Score', value: '284.8 / 1000', highlight: true }
                ]
            },
            D5: {
                thumbnail: 'OspreyRacingCars/d5-car.png',
                photos: [],
                resultHeading: '2016 Formula SAE Results · #72',
                specs: [
                    { label: 'Overall', value: '102 / 115' },
                    { label: 'Cost Score', value: '60.0 / 100' },
                    { label: 'Presentation Score', value: '35.0 / 75' },
                    { label: 'Design Score', value: '70.0 / 150' },
                    { label: 'Acceleration Score', value: '0.0 / 100' },
                    { label: 'Skidpad Score', value: '0.0 / 75' },
                    { label: 'Autocross Score', value: '0.0 / 125' },
                    { label: 'Endurance Score', value: '0.0 / 275' },
                    { label: 'Efficiency Score', value: '0.0 / 100' },
                    { label: 'Total Score', value: '165.1 / 1000', highlight: true }
                ]
            },
            D6: {
                thumbnail: 'OspreyRacingCars/d6-car.png',
                photos: [],
                resultHeading: '2017 Formula SAE Results · #40',
                specs: [
                    { label: 'Overall', value: '48 / 109' },
                    { label: 'Cost Score', value: '63.4 / 100' },
                    { label: 'Presentation Score', value: '34.4 / 75' },
                    { label: 'Design Score', value: '55.0 / 150' },
                    { label: 'Acceleration Score', value: '56.8 / 100' },
                    { label: 'Skidpad Score', value: '34.4 / 75' },
                    { label: 'Autocross Score', value: '61.2 / 125' },
                    { label: 'Endurance Score', value: '118.1 / 275' },
                    { label: 'Efficiency Score', value: '0.0 / 100' },
                    { label: 'Total Score', value: '423.2 / 1000', highlight: true }
                ]
            },
            D7: {
                thumbnail: 'OspreyRacingCars/d7-car.png',
                photos: [],
                resultHeading: '2018 Formula SAE Results · #91',
                specs: [
                    { label: 'Overall', value: '67 / 114' },
                    { label: 'Cost Score', value: '57.0 / 100' },
                    { label: 'Presentation Score', value: '66.9 / 75' },
                    { label: 'Design Score', value: '50.0 / 150' },
                    { label: 'Acceleration Score', value: '56.1 / 100' },
                    { label: 'Skidpad Score', value: '24.4 / 75' },
                    { label: 'Autocross Score', value: '14.9 / 125' },
                    { label: 'Endurance Score', value: '25.0 / 275' },
                    { label: 'Efficiency Score', value: '0.0 / 100' },
                    { label: 'Total Score', value: '294.3 / 1000', highlight: true }
                ]
            },
            D8: {
                thumbnail: 'OspreyRacingCars/d8-car.png',
                photos: [],
                resultHeading: '2019 Formula SAE Results · #82',
                specs: [
                    { label: 'Overall', value: '98 / 108' },
                    { label: 'Cost Score', value: '65.5 / 100' },
                    { label: 'Presentation Score', value: '34.9 / 75' },
                    { label: 'Design Score', value: '70.0 / 150' },
                    { label: 'Acceleration Score', value: '0.0 / 100' },
                    { label: 'Skidpad Score', value: '0.0 / 75' },
                    { label: 'Autocross Score', value: '0.0 / 125' },
                    { label: 'Endurance Score', value: '0.0 / 275' },
                    { label: 'Efficiency Score', value: '0.0 / 100' },
                    { label: 'Total Score', value: '170.4 / 1000', highlight: true }
                ]
            },
            D9: {
                thumbnail: 'OspreyRacingCars/d9-car.png',
                photos: [],
                resultHeading: '2021 Formula SAE Results · #88',
                note: 'D9 returned to competition in 2021 after the 2020 FSAE COVID-19 cancellation. No static event scores were recorded.',
                specs: [
                    { label: 'Overall', value: '31 / 40' },
                    { label: 'Acceleration Score', value: '59.9 / 100' },
                    { label: 'Skidpad Score', value: '48.3 / 75' },
                    { label: 'Autocross Score', value: '6.5 / 125' },
                    { label: 'Endurance Score', value: '13.0 / 275' },
                    { label: 'Efficiency Score', value: '0.0 / 100' },
                    { label: 'Total Score', value: '127.8 / 675', highlight: true }
                ]
            },
            D10: {
                name: 'DX',
                thumbnail: 'OspreyRacingCars/dx-home.png',
                zoomThumbnail: true,
                photos: [],
                resultHeading: '2022 Formula SAE Results · #150',
                specs: [
                    { label: 'Overall', value: '18 / 89' },
                    { label: 'Cost Score', value: '61.1 / 100' },
                    { label: 'Presentation Score', value: '42.9 / 75' },
                    { label: 'Design Score', value: '80.0 / 150' },
                    { label: 'Acceleration Score', value: '37.8 / 100' },
                    { label: 'Skidpad Score', value: '54.8 / 75' },
                    { label: 'Autocross Score', value: '87.8 / 125' },
                    { label: 'Endurance Score', value: '155.1 / 275' },
                    { label: 'Efficiency Score', value: '49.7 / 100' },
                    { label: 'Total Score', value: '569.1 / 1000', highlight: true }
                ]
            },
            D2: {
                thumbnail: 'OspreyRacingCars/d2-car.png',
                photos: [],
                resultHeading: '2013 Formula SAE Results · #47',
                specs: [
                    { label: 'Overall', value: '61 / 104' },
                    { label: 'Cost Score', value: '57.8 / 100' },
                    { label: 'Presentation Score', value: '41.6 / 75' },
                    { label: 'Design Score', value: '60.0 / 150' },
                    { label: 'Acceleration Score', value: '6.9 / 100' },
                    { label: 'Skidpad Score', value: '2.5 / 75' },
                    { label: 'Autocross Score', value: '61.5 / 125' },
                    { label: 'Endurance Score', value: '63.6 / 275' },
                    { label: 'Efficiency Score', value: '0.0 / 100' },
                    { label: 'Total Score', value: '293.9 / 1000', highlight: true }
                ]
            },
            D1: {
                name: 'SwoopDie',
                thumbnail: 'OspreyRacingCars/swoopdie.png',
                photos: [],
                resultHeading: 'Formula SAE Final Results',
                specs: [
                    { label: 'Overall', value: '81 / 105' },
                    { label: 'Cost Score', value: '62.7 / 100' },
                    { label: 'Presentation Score', value: '37.9 / 75' },
                    { label: 'Design Score', value: '60.0 / 150' },
                    { label: 'Acceleration Score', value: '3.5 / 100' },
                    { label: 'Skidpad Score', value: '16.1 / 75' },
                    { label: 'Autocross Score', value: '7.5 / 125' },
                    { label: 'Endurance Score', value: '10.0 / 275' },
                    { label: 'Economy Score', value: '0.0 / 100' },
                    { label: 'Total Score', value: '197.6 / 1000', highlight: true }
                ],
            }
        };
        function openCarDetail(carId) {
            if (selectedCarId === carId) {
                closeCarDetail();
                return;
            }

            selectedCarId = carId;
            carGrid.querySelectorAll('.car-tile[data-car-id]').forEach(tile => {
                tile.setAttribute('aria-pressed', String(tile.dataset.carId === carId));
            });
            const details = carDetails[carId];
            carDetailTitle.textContent = details?.name || carId;
            carDetailGallery.replaceChildren();
            carDetailGallery.hidden = !details?.photos?.length;
            carResultsHeading.textContent = details?.resultHeading || '';
            carResultsHeading.hidden = !details?.resultHeading;
            carDetailNote.textContent = details?.note || '';
            carDetailNote.hidden = !details?.note;
            carDetailFootnote.textContent = details?.footnote || '';
            carDetailFootnote.hidden = !details?.footnote;
            carSpecs.replaceChildren();
            carDetailContent.classList.toggle('has-results', Boolean(details?.resultHeading));
            carDetailContent.hidden = !details;

            if (details) {
                (details.photos || []).forEach(photo => {
                    const image = document.createElement('img');
                    image.src = mediaUrl(photo.src);
                    image.alt = photo.alt;
                    image.loading = 'lazy';
                    image.decoding = 'async';
                    carDetailGallery.appendChild(image);
                });
                details.specs.forEach(spec => {
                    const card = document.createElement('div');
                    card.className = 'car-spec';
                    if (spec.highlight) card.classList.add('is-highlight');
                    const label = document.createElement('strong');
                    label.textContent = spec.label;
                    const value = document.createElement('span');
                    value.textContent = spec.value;
                    card.append(label, value);
                    carSpecs.appendChild(card);
                });
            }

            carDetail.hidden = false;
            carDetail.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        function closeCarDetail() {
            selectedCarId = null;
            carGrid.querySelectorAll('.car-tile[data-car-id]').forEach(tile => {
                tile.setAttribute('aria-pressed', 'false');
            });
            carDetail.hidden = true;
            carDetailContent.hidden = true;
        }

        carModels.forEach(carId => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'car-tile';
            button.dataset.carId = carId;
            button.setAttribute('aria-pressed', 'false');
            const displayName = carDetails[carId]?.name || carId;
            const tileStatus = carId === 'D15' ? 'To Be Announced' : carId === 'D9' ? 'Raced 2021' : '';
            button.setAttribute('aria-label', tileStatus ? `${displayName}, ${tileStatus}` : `Open ${displayName}`);
            const details = carDetails[carId];
            if (carId === 'D15') {
                const image = document.createElement('img');
                image.src = mediaUrl('OspreyRacingCars/d15-cover.jpeg');
                image.alt = '';
                image.loading = 'lazy';
                image.decoding = 'async';
                button.appendChild(image);
            } else if (details && details.thumbnail) {
                const image = document.createElement('img');
                image.src = mediaUrl(details.thumbnail);
                image.alt = '';
                image.loading = 'lazy';
                image.decoding = 'async';
                if (details.zoomThumbnail) {
                    const frame = document.createElement('span');
                    frame.className = 'car-tile-image-frame';
                    frame.appendChild(image);
                    button.appendChild(frame);
                } else {
                    button.appendChild(image);
                }
            }
            if (tileStatus) {
                const status = document.createElement('span');
                status.className = 'car-tile-status';
                status.textContent = tileStatus;
                button.insertBefore(status, button.firstChild);
            }
            const label = document.createElement('span');
            label.className = 'car-tile-label';
            label.textContent = displayName;
            button.appendChild(label);
            button.addEventListener('click', () => openCarDetail(carId));
            carGrid.appendChild(button);
        });

        const viewMoreButton = document.createElement('button');
        viewMoreButton.type = 'button';
        viewMoreButton.className = 'car-tile view-more';
        viewMoreButton.setAttribute('aria-label', 'Show older car models');
        viewMoreButton.setAttribute('aria-expanded', 'false');
        viewMoreButton.setAttribute('aria-controls', 'car-grid');
        viewMoreButton.innerHTML = '<span class="car-tile-label">View more...</span><span class="view-more-hint">Show older models</span>';
        const d1Button = carGrid.querySelector('[data-car-id="D1"]');
        const d2Button = carGrid.querySelector('[aria-label="Open D2"]');
        d1Button.hidden = true;
        d2Button.hidden = true;
        viewMoreButton.addEventListener('click', () => {
            const isExpanded = viewMoreButton.getAttribute('aria-expanded') === 'true';
            if ((!isExpanded && selectedCarId) ||
                (isExpanded && (selectedCarId === 'D2' || selectedCarId === 'D1'))) {
                closeCarDetail();
            }
            d1Button.hidden = isExpanded;
            d2Button.hidden = isExpanded;
            viewMoreButton.setAttribute('aria-expanded', String(!isExpanded));
            viewMoreButton.setAttribute('aria-label', isExpanded ? 'Show older car models' : 'Hide older car models');
            viewMoreButton.querySelector('.car-tile-label').textContent = isExpanded ? 'View more...' : 'View less';
            viewMoreButton.querySelector('.view-more-hint').textContent = isExpanded ? 'Show older models' : 'Hide older models';
            if (isExpanded) {
                carGrid.insertBefore(viewMoreButton, d2Button);
            } else {
                carGrid.insertBefore(d2Button, viewMoreButton);
                carGrid.appendChild(viewMoreButton);
            }
        });
        carGrid.insertBefore(viewMoreButton, d2Button);

        document.getElementById('car-detail-back').addEventListener('click', () => {
            closeCarDetail();
        });

        // ---------- Independent 3D model viewers ----------
        const modelLoader = new THREE.GLTFLoader();
        const viewers = {};

        function createModelViewer(holderId, initialCameraPosition = new THREE.Vector3(0, 2, 10)) {
            const holder = document.getElementById(holderId);
            const scene = new THREE.Scene();
            scene.background = new THREE.Color(0x222222);

            const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
            camera.position.copy(initialCameraPosition);

            const renderer = new THREE.WebGLRenderer({ antialias: true });
            renderer.setPixelRatio(window.devicePixelRatio);
            renderer.setSize(1, 1);
            holder.appendChild(renderer.domElement);

            const controls = new THREE.TrackballControls(camera, renderer.domElement);
            controls.rotateSpeed = 3.0;
            controls.staticMoving = false;
            controls.dynamicDampingFactor = 0.1;
            controls.noRotate = false;
            controls.noZoom = false;
            controls.noPan = false;
            controls.minDistance = 3;
            controls.maxDistance = 40;
            controls.mouseButtons = {
                LEFT: THREE.MOUSE.ROTATE,
                MIDDLE: THREE.MOUSE.DOLLY,
                RIGHT: THREE.MOUSE.PAN
            };

            scene.add(new THREE.AmbientLight(0xffffff, 0.7));
            const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
            dirLight.position.set(5, 10, 7);
            scene.add(dirLight);

            return { holder, scene, camera, renderer, controls, initialCameraPosition, model: null };
        }

        viewers.additional0 = createModelViewer('model-viewer-0', new THREE.Vector3(6.3, 4.5, 6.3));
        viewers.chassis = createModelViewer('chassis-viewer');
        viewers.additional1 = createModelViewer('model-viewer-1', new THREE.Vector3(6.4, 5.5, 6.4));
        viewers.additional2 = createModelViewer('model-viewer-2', new THREE.Vector3(-4, -7, 6));

        function disposeModel(model) {
            model.traverse(object => {
                if (!object.isMesh) return;
                object.geometry.dispose();
                const materials = Array.isArray(object.material) ? object.material : [object.material];
                materials.forEach(material => {
                    Object.values(material).forEach(value => {
                        if (value && value.isTexture) value.dispose();
                    });
                    material.dispose();
                });
            });
        }

        function fitModel(model, viewer, size = 5) {
            model.updateMatrixWorld(true);
            const bounds = new THREE.Box3().setFromObject(model);
            const dimensions = bounds.getSize(new THREE.Vector3());
            const center = bounds.getCenter(new THREE.Vector3());
            const largestDimension = Math.max(dimensions.x, dimensions.y, dimensions.z);
            if (!Number.isFinite(largestDimension) || largestDimension <= 0) {
                throw new Error('The model has no measurable geometry.');
            }

            const fittedModel = new THREE.Group();
            fittedModel.add(model);
            const scale = size / largestDimension;
            fittedModel.scale.setScalar(scale);
            fittedModel.position.copy(center).multiplyScalar(-scale);
            viewer.camera.position.copy(viewer.initialCameraPosition);
            viewer.controls.target.set(0, 0, 0);
            viewer.controls.update();
            return fittedModel;
        }

        function replaceViewerModel(viewer, model, size) {
            const fittedModel = fitModel(model, viewer, size);
            if (viewer.model) {
                viewer.scene.remove(viewer.model);
                disposeModel(viewer.model);
            }
            viewer.model = fittedModel;
            viewer.scene.add(fittedModel);
        }

        function loadR2Model(viewer, filename, displayName, status) {
            modelLoader.load(modelUrl(filename), gltf => {
                try {
                    replaceViewerModel(viewer, gltf.scene, 5);
                    status.textContent = `${displayName} loaded.`;
                } catch (error) {
                    status.textContent = `Could not display ${displayName}: ${error.message}`;
                    console.error(`Could not display the ${displayName} model:`, error);
                }
            }, undefined, error => {
                status.textContent = `Could not load ${displayName}.`;
                console.error(`Failed to load the ${displayName} model from Cloudflare R2:`, error);
            });
        }

        loadR2Model(
            viewers.additional0,
            'D15_Frame_(Solid_Tubing).glb',
            'D15 Frame (Solid Tubing)',
            document.getElementById('model-status-0')
        );
        loadR2Model(
            viewers.chassis,
            'D14_Aero.glb',
            'D14 Aero',
            document.getElementById('chassis-status')
        );
        loadR2Model(
            viewers.additional1,
            'inline-4_engine.glb',
            'Inline-4 Engine',
            document.getElementById('model-status-1')
        );
        loadR2Model(
            viewers.additional2,
            'Wheel_wCover.glb',
            'Racing Wheel',
            document.getElementById('model-status-2')
        );

        function resizeModelViewers() {
            Object.values(viewers).forEach(viewer => {
                const width = viewer.holder.clientWidth;
                const height = viewer.holder.clientHeight;
                if (!width || !height) return;
                viewer.camera.aspect = width / height;
                viewer.camera.updateProjectionMatrix();
                viewer.renderer.setSize(width, height);
                viewer.controls.handleResize();
            });
        }

        function animate() {
            requestAnimationFrame(animate);
            Object.values(viewers).forEach(viewer => {
                viewer.controls.update();
                viewer.renderer.render(viewer.scene, viewer.camera);
            });
        }
        animate();

        window.addEventListener('resize', resizeModelViewers);
