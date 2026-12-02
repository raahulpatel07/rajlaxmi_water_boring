"use strict";


/* =========================================================
   BASIC SETTINGS
   ========================================================= */

// Ye values admin panel (site_settings) se badal sakti hain
let PHONE = "8303746358";
let WHATSAPP = "918303746358";

// Home page par kitne items dikhenge (baaki "और देखें" se naye page par)
const PHOTO_PREVIEW = 6;
const VIDEO_PREVIEW = 3;

const $ = id => document.getElementById(id);

// gallery.html par body data-page="gallery" hota hai
const IS_GALLERY_PAGE = Boolean(document.body && document.body.dataset.page === "gallery");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;



/* =========================================================
   LANGUAGE
   ========================================================= */

let currentLanguage = "hi";

try {
    currentLanguage =
        localStorage.getItem("rajlaxmi-language") === "en"
            ? "en"
            : "hi";
} catch (error) {
    currentLanguage = "hi";
}


const languageBtn = $("languageBtn");


function applyLanguage(language) {

    currentLanguage = language;

    document.documentElement.lang = language;

    document.querySelectorAll("[data-hi][data-en]").forEach(element => {
        element.textContent =
            language === "hi"
                ? element.dataset.hi
                : element.dataset.en;
    });

    if (languageBtn) {
        languageBtn.textContent = language === "hi" ? "EN" : "हिं";
    }

    try {
        localStorage.setItem("rajlaxmi-language", language);
    } catch (error) {
        // Storage na ho to bhi chalega.
    }
}


if (languageBtn) {
    languageBtn.addEventListener("click", () => {
        applyLanguage(currentLanguage === "hi" ? "en" : "hi");
    });
}

applyLanguage(currentLanguage);



/* =========================================================
   THEME
   ========================================================= */

const themeBtn = $("themeBtn");

let currentTheme = "dark";

try {
    currentTheme =
        localStorage.getItem("rajlaxmi-theme") === "light"
            ? "light"
            : "dark";
} catch (error) {
    currentTheme = "dark";
}


function applyTheme(theme) {

    currentTheme = theme;

    document.body.dataset.theme = theme;

    if (themeBtn) {
        themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
    }

    try {
        localStorage.setItem("rajlaxmi-theme", theme);
    } catch (error) {
        // Storage na ho to bhi chalega.
    }
}


if (themeBtn) {
    themeBtn.addEventListener("click", () => {
        applyTheme(currentTheme === "dark" ? "light" : "dark");
    });
}

applyTheme(currentTheme);



/* =========================================================
   MOBILE MENU
   ========================================================= */

const menuBtn = $("menuBtn");
const navMenu = $("navMenu");


function closeMenu() {

    if (!menuBtn || !navMenu) {
        return;
    }

    navMenu.classList.remove("open");
    menuBtn.textContent = "☰";
    menuBtn.setAttribute("aria-expanded", "false");
}


if (menuBtn && navMenu) {

    menuBtn.addEventListener("click", () => {

        const open = navMenu.classList.toggle("open");

        menuBtn.textContent = open ? "✕" : "☰";
        menuBtn.setAttribute("aria-expanded", String(open));

    });

    navMenu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });
}



/* =========================================================
   HERO SLIDER
   ========================================================= */

const slides = [...document.querySelectorAll(".hero-slide")];
const dots = [...document.querySelectorAll(".dot")];

let currentSlide = 0;
let slideTimer = null;


function showSlide(index) {

    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
        slide.classList.toggle("active", i === currentSlide);
    });

    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === currentSlide);
    });
}


function startSlider() {

    clearInterval(slideTimer);

    slideTimer = setInterval(() => {

        if (!document.hidden) {
            showSlide(currentSlide + 1);
        }

    }, 5500);
}


if (slides.length > 0) {

    const prevBtn = $("prevSlide");
    const nextBtn = $("nextSlide");

    if (prevBtn) {
        prevBtn.addEventListener("click", () => {
            showSlide(currentSlide - 1);
            startSlider();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", () => {
            showSlide(currentSlide + 1);
            startSlider();
        });
    }

    dots.forEach(dot => {
        dot.addEventListener("click", () => {
            showSlide(Number(dot.dataset.slide));
            startSlider();
        });
    });

    startSlider();
}



/* =========================================================
   BACKGROUND VIDEOS
   ========================================================= */

const bgVideos = [$("video1"), $("video2")].filter(Boolean);

let activeVideo = 0;
let switchingVideo = false;


async function playVideo(video) {

    try {
        await video.play();
        return true;
    } catch (error) {
        return false;
    }
}


async function switchBackgroundVideo() {

    if (switchingVideo || reduceMotion || document.hidden) {
        return;
    }

    switchingVideo = true;

    const current = bgVideos[activeVideo];
    const nextIndex = (activeVideo + 1) % bgVideos.length;
    const next = bgVideos[nextIndex];

    next.currentTime = 0;

    if (next.readyState < 2) {
        next.load();
    }

    const success = await playVideo(next);

    if (!success) {

        switchingVideo = false;

        current.currentTime = 0;

        await playVideo(current);

        return;
    }

    next.classList.add("active");

    setTimeout(() => {

        current.classList.remove("active");
        current.pause();

        activeVideo = nextIndex;

        switchingVideo = false;

    }, 1350);
}


if (bgVideos.length >= 2) {

    bgVideos.forEach((video, index) => {

        video.addEventListener("ended", () => {

            if (activeVideo === index) {
                switchBackgroundVideo();
            }

        });

    });

    if (!reduceMotion) {
        playVideo(bgVideos[0]);
    } else {
        bgVideos.forEach(video => video.pause());
    }

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {

            bgVideos.forEach(video => video.pause());

        } else if (!reduceMotion && !switchingVideo) {

            playVideo(bgVideos[activeVideo]);

        }

    });
}



/* =========================================================
   SCROLL ANIMATION
   ========================================================= */

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !reduceMotion) {

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.08
    });

    revealElements.forEach(element => observer.observe(element));

} else {

    revealElements.forEach(element => {
        element.classList.add("visible");
    });

}



/* =========================================================
   WHATSAPP
   ========================================================= */

function openWhatsApp(message) {

    const url =
        `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

    window.location.href = url;
}


document.querySelectorAll(".price-btn").forEach(button => {

    button.addEventListener("click", () => {

        const service = button.dataset.service;

        const message = [
            "Namaste Raju Patel ji,",
            "",
            `Mujhe ${service} ka rate jaanna hai.`,
            "Kripya availability aur per-feet rate batayein.",
            "",
            "Rajlaxmi Water Boring Website"
        ].join("\n");

        openWhatsApp(message);

    });

});



/* =========================================================
   ENQUIRY FORM
   ========================================================= */

const enquiryForm = $("enquiryForm");

if (enquiryForm) {

    enquiryForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!enquiryForm.reportValidity()) {
            return;
        }

        const name = $("customerName").value.trim();
        const phone = $("customerPhone").value.trim();
        const village = $("customerVillage").value.trim();
        const type = $("boringType").value;
        const date = $("workDate").value;
        const details = $("customerMessage").value.trim();

        if (!/^[0-9]{10}$/.test(phone)) {
            alert("Please enter a valid 10-digit mobile number.");
            return;
        }

        const message = [
            "Namaste Raju Patel ji,",
            "",
            "Mujhe water boring ki enquiry karni hai.",
            "",
            `Name: ${name}`,
            `Mobile: ${phone}`,
            `Village: ${village}`,
            `Boring Type: ${type}`,
            `Required Date: ${date || "Not decided"}`,
            `Details: ${details || "None"}`,
            "",
            "Kripya rate aur availability batayein."
        ].join("\n");

        openWhatsApp(message);

    });

}



/* =========================================================
   LIGHTBOX (home page ki photos ke liye)
   ========================================================= */

const lightbox = $("lightbox");
const lightboxImage = $("lightboxImage");
const lightboxCaption = $("lightboxCaption");
const closeLightboxBtn = $("closeLightbox");
const galleryGrid = $("galleryGrid");

let previousFocus = null;


function openLightbox(image, caption) {

    if (!lightbox) {
        return;
    }

    previousFocus = document.activeElement;

    lightboxImage.src = image;
    lightboxImage.alt = caption;
    lightboxCaption.textContent = caption;

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");

    document.body.classList.add("lightbox-open");

    if (closeLightboxBtn) {
        closeLightboxBtn.focus();
    }
}


function closeLightbox() {

    if (!lightbox) {
        return;
    }

    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");

    lightboxImage.removeAttribute("src");

    document.body.classList.remove("lightbox-open");

    if (previousFocus) {
        previousFocus.focus();
    }
}


if (galleryGrid && lightbox) {

    galleryGrid.addEventListener("click", event => {

        const item = event.target.closest(".gallery-item");

        if (!item) {
            return;
        }

        // Photo link ko naye tab mein na khole, lightbox mein dikhaye
        event.preventDefault();

        openLightbox(item.dataset.image, item.dataset.caption);

    });

}


if (closeLightboxBtn) {
    closeLightboxBtn.addEventListener("click", closeLightbox);
}


if (lightbox) {
    lightbox.addEventListener("click", event => {

        if (event.target === lightbox) {
            closeLightbox();
        }

    });
}


document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        if (lightbox && lightbox.classList.contains("open")) {
            closeLightbox();
        }

        closeMenu();
    }

    if (event.key === "Tab" && lightbox && lightbox.classList.contains("open") && closeLightboxBtn) {
        event.preventDefault();
        closeLightboxBtn.focus();
    }

});



/* =========================================================
   SUPABASE CLIENT
   ========================================================= */

function createSupabaseClient() {

    try {

        if (typeof window.getRajlaxmiSupabase === "function") {

            const existing = window.getRajlaxmiSupabase();

            if (existing) {
                return existing;
            }
        }

        const config = window.RAJLAXMI_CONFIG;

        if (!config || !window.supabase || typeof window.supabase.createClient !== "function") {
            return null;
        }

        return window.supabase.createClient(
            config.supabaseUrl,
            config.supabaseKey
        );

    } catch (error) {

        console.error("Supabase setup error:", error);

        return null;
    }
}


const supabaseClient = createSupabaseClient();


function getPublicFileUrl(bucket, path) {

    if (!supabaseClient || !path) {
        return "";
    }

    const { data } = supabaseClient.storage
        .from(bucket)
        .getPublicUrl(path);

    return data.publicUrl;
}


function normalizePhone(value) {

    const digits = String(value).replace(/\D/g, "");

    return digits.length === 10 ? `91${digits}` : digits;
}



/* =========================================================
   SITE SETTINGS (business details, rates)
   ========================================================= */

// Text badalne ka helper. data-hi / data-en wale elements ke dono values bhi badal deta hai,
// taaki language switch karne par value wapas purani na ho jaye.
function setSettingText(element, value) {

    element.textContent = value;

    if (element.dataset.hi !== undefined) {
        element.dataset.hi = value;
    }

    if (element.dataset.en !== undefined) {
        element.dataset.en = value;
    }
}


function applySiteSettings(settings) {

    // data-setting="business_name" wale elements ka text badlega
    document.querySelectorAll("[data-setting]").forEach(element => {

        const value = settings[element.dataset.setting];

        if (value) {
            setSettingText(element, value);
        }

    });


    // data-setting-tel="phone" wale links ka tel: badlega
    document.querySelectorAll("[data-setting-tel]").forEach(element => {

        const value = settings[element.dataset.settingTel];

        if (value) {
            element.setAttribute("href", `tel:+${normalizePhone(value)}`);
        }

    });


    // data-setting-wa="whatsapp" wale links ka wa.me badlega
    document.querySelectorAll("[data-setting-wa]").forEach(element => {

        const value = settings[element.dataset.settingWa];

        if (value) {
            element.setAttribute("href", `https://wa.me/${normalizePhone(value)}`);
        }

    });


    if (settings.phone) {
        PHONE = settings.phone;
    }

    if (settings.whatsapp) {
        WHATSAPP = normalizePhone(settings.whatsapp);
    }
}


async function loadSiteSettings() {

    if (!supabaseClient) {
        return;
    }

    const { data, error } = await supabaseClient
        .from("site_settings")
        .select("key, value");

    if (error) {
        console.error("Settings error:", error.message);
        return;
    }

    const settings = {};

    (data || []).forEach(row => {

        const value = (row.value || "").trim();

        if (value) {
            settings[row.key] = value;
        }

    });

    applySiteSettings(settings);
}



/* =========================================================
   GALLERY DATA (photos + videos)
   ========================================================= */

async function fetchGalleryData() {

    const empty = { photos: [], videos: [] };

    if (!supabaseClient) {
        return empty;
    }

    const [photoRes, videoRes] = await Promise.all([
        supabaseClient
            .from("gallery_photos")
            .select("id, caption, photo_url, storage_path, created_at")
            .order("created_at", { ascending: false })
            .limit(200),

        supabaseClient
            .from("gallery_videos")
            .select("id, title, video_url, storage_path, created_at")
            .order("created_at", { ascending: false })
            .limit(100)
    ]);

    if (photoRes.error) {
        console.error("Photos error:", photoRes.error.message);
    }

    if (videoRes.error) {
        console.error("Videos error:", videoRes.error.message);
    }

    const photos = (photoRes.error ? [] : photoRes.data || [])
        .map(photo => ({
            url: photo.photo_url || getPublicFileUrl("gallery", photo.storage_path),
            caption: photo.caption || "Rajlaxmi Water Boring"
        }))
        .filter(photo => photo.url);

    const videos = (videoRes.error ? [] : videoRes.data || [])
        .map(video => ({
            url: video.video_url || getPublicFileUrl("videos", video.storage_path),
            title: video.title || "Rajlaxmi Water Boring"
        }))
        .filter(video => video.url);

    return { photos, videos };
}



/* =========================================================
   GALLERY RENDERING
   ========================================================= */

function injectGalleryStyles() {

    if (document.getElementById("rj-gallery-style")) {
        return;
    }

    const style = document.createElement("style");
    style.id = "rj-gallery-style";

    style.textContent = `
        .gallery-block {
            grid-column: 1 / -1;
            width: 100%;
            margin-top: 28px;
        }
        .gallery-block-title {
            font-size: 1.25rem;
            margin: 0 0 12px;
        }
        .gallery-empty {
            opacity: 0.75;
            margin: 6px 0 0;
        }
        .rj-gallery-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
            gap: 14px;
        }
        .rj-gallery-grid .gallery-item {
            display: block;
            text-decoration: none;
            color: inherit;
            border-radius: 14px;
            overflow: hidden;
        }
        .rj-gallery-grid .gallery-item img {
            width: 100%;
            height: 160px;
            object-fit: cover;
            display: block;
        }
        .rj-gallery-grid .gallery-item span {
            display: block;
            padding: 8px 10px;
            font-size: 0.9rem;
        }
        .rj-gallery-grid .video-item {
            margin: 0;
            border-radius: 14px;
            overflow: hidden;
        }
        .rj-gallery-grid .video-item video {
            width: 100%;
            display: block;
            background: #000;
            border-radius: 14px;
        }
        .rj-gallery-grid .video-item figcaption {
            padding: 8px 10px;
            font-size: 0.9rem;
        }
        .gallery-more {
            display: inline-block;
            margin-top: 16px;
            padding: 10px 20px;
            border: 1px solid currentColor;
            border-radius: 999px;
            text-decoration: none;
            color: inherit;
            font-weight: 600;
        }
        .gallery-more:hover {
            opacity: 0.8;
        }
    `;

    document.head.appendChild(style);
}


function createPhotoItem(photo) {

    const link = document.createElement("a");
    link.className = "gallery-item";
    link.href = photo.url;
    link.target = "_blank";
    link.rel = "noopener";
    link.dataset.image = photo.url;
    link.dataset.caption = photo.caption;

    const image = document.createElement("img");
    image.src = photo.url;
    image.alt = photo.caption;
    image.loading = "lazy";

    const label = document.createElement("span");
    label.textContent = photo.caption;

    link.append(image, label);

    return link;
}


function createVideoItem(video) {

    const figure = document.createElement("figure");
    figure.className = "video-item";

    const player = document.createElement("video");
    player.src = video.url;
    player.controls = true;
    player.preload = "metadata";
    player.playsInline = true;

    const caption = document.createElement("figcaption");
    caption.textContent = video.title;

    figure.append(player, caption);

    return figure;
}


// kind: "photos" ya "videos"
// limit: kitne items dikhane hain (Infinity = sab)
function makeSection(kind, items, limit) {

    const isPhoto = kind === "photos";

    const section = document.createElement("div");
    section.className = "gallery-block";

    const title = document.createElement("h3");
    title.className = "gallery-block-title";
    title.dataset.hi = isPhoto ? "तस्वीरें" : "वीडियो";
    title.dataset.en = isPhoto ? "Photos" : "Videos";
    title.textContent = currentLanguage === "hi" ? title.dataset.hi : title.dataset.en;
    section.appendChild(title);

    if (items.length === 0) {

        const empty = document.createElement("p");
        empty.className = "gallery-empty";
        empty.dataset.hi = isPhoto
            ? "अभी कोई तस्वीर उपलब्ध नहीं है।"
            : "अभी कोई वीडियो उपलब्ध नहीं है।";
        empty.dataset.en = isPhoto
            ? "No photos available yet."
            : "No videos available yet.";
        empty.textContent = currentLanguage === "hi" ? empty.dataset.hi : empty.dataset.en;

        section.appendChild(empty);

        return section;
    }

    const grid = document.createElement("div");
    grid.className = "rj-gallery-grid";

    items.slice(0, limit).forEach(item => {
        grid.appendChild(isPhoto ? createPhotoItem(item) : createVideoItem(item));
    });

    section.appendChild(grid);

    const remaining = items.length - limit;

    if (remaining > 0) {

        const more = document.createElement("a");
        more.className = "gallery-more";
        more.href = `gallery.html?type=${kind}`;
        more.target = "_blank";
        more.rel = "noopener";
        more.dataset.hi = `और ${remaining} देखें (नए पेज में)`;
        more.dataset.en = `View ${remaining} more (new page)`;
        more.textContent = currentLanguage === "hi" ? more.dataset.hi : more.dataset.en;

        section.appendChild(more);
    }

    return section;
}


// Home page: preview dikhayein. Supabase khali ho to purana static content nahi hatega.
function renderHomeGallery(data) {

    if (!galleryGrid) {
        return;
    }

    if (data.photos.length > 0) {
        galleryGrid.replaceChildren(
            makeSection("photos", data.photos, PHOTO_PREVIEW)
        );
    }

    if (data.videos.length > 0) {
        galleryGrid.appendChild(
            makeSection("videos", data.videos, VIDEO_PREVIEW)
        );
    }
}


// gallery.html: sab items. ?type=photos ya ?type=videos ho to sirf wahi section dikhega.
function renderGalleryPage(data) {

    const type = new URLSearchParams(window.location.search).get("type");

    const photoBox = $("allPhotos");
    const videoBox = $("allVideos");

    if (photoBox) {
        photoBox.replaceChildren(makeSection("photos", data.photos, Infinity));
        photoBox.hidden = type === "videos";
    }

    if (videoBox) {
        videoBox.replaceChildren(makeSection("videos", data.videos, Infinity));
        videoBox.hidden = type === "photos";
    }
}



/* =========================================================
   INIT DYNAMIC CONTENT
   ========================================================= */

async function initDynamicContent() {

    injectGalleryStyles();

    const settingsPromise = loadSiteSettings().catch(error => {
        console.error("Settings load error:", error);
    });

    let data = { photos: [], videos: [] };

    try {
        data = await fetchGalleryData();
    } catch (error) {
        console.error("Gallery load error:", error);
    }

    await settingsPromise;

    if (IS_GALLERY_PAGE) {
        renderGalleryPage(data);
    } else {
        renderHomeGallery(data);
    }
}


initDynamicContent();



/* =========================================================
   FOOTER YEAR
   ========================================================= */

const yearEl = $("year");

if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}