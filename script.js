// SUPABASE DYNAMIC SITE SYNC (Settings, Photos, Videos)
(async function syncDynamicData() {
    if (!window.getRajlaxmiSupabase) return;
    const supabase = window.getRajlaxmiSupabase();
    if (!supabase) return;

    try {
        // 1. Fetch & Apply Business Settings
        const { data: settings } = await supabase.from("site_settings").select("*");
        if (settings && settings.length > 0) {
            const map = {};
            settings.forEach(item => { map[item.key] = item.value; });

            // Phone updates
            if (map.phone) {
                document.querySelectorAll("[data-dynamic='phone']").forEach(el => { el.textContent = map.phone; });
                document.querySelectorAll("a[href^='tel:']").forEach(el => { el.href = `tel:${map.phone}`; });
            }

            // WhatsApp updates
            if (map.whatsapp) {
                document.querySelectorAll("a[href*='wa.me']").forEach(el => {
                    const currentHref = el.getAttribute("href");
                    const url = new URL(currentHref, window.location.origin);
                    const textParam = url.searchParams.get("text") || "";
                    el.href = `https://wa.me/91${map.whatsapp}${textParam ? '?text=' + encodeURIComponent(textParam) : ''}`;
                });
            }

            // Address updates
            if (map.address) {
                document.querySelectorAll("[data-dynamic='address']").forEach(el => { el.textContent = map.address; });
            }

            // Experience
            if (map.experience) {
                document.querySelectorAll("[data-dynamic='experience']").forEach(el => { el.textContent = map.experience; });
            }

            // Rates
            if (map.rate_6inch) {
                document.querySelectorAll("[data-dynamic='rate-6inch']").forEach(el => { el.textContent = map.rate_6inch; });
            }
            if (map.rate_8inch) {
                document.querySelectorAll("[data-dynamic='rate-8inch']").forEach(el => { el.textContent = map.rate_8inch; });
            }
            if (map.rate_custom) {
                document.querySelectorAll("[data-dynamic='rate-custom']").forEach(el => { el.textContent = map.rate_custom; });
            }
        }

        // 2. Fetch & Apply Dynamic Photos
        const { data: photos } = await supabase.from("gallery_photos").select("*").order("created_at", { ascending: false });
        const galleryGrid = document.querySelector(".gallery-grid") || document.getElementById("gallery-grid");
        if (photos && photos.length > 0 && galleryGrid) {
            galleryGrid.innerHTML = "";
            photos.forEach(p => {
                const item = document.createElement("div");
                item.className = "gallery-item";
                item.innerHTML = `
                    <img src="${p.photo_url}" alt="${p.caption || 'Boring Work Photo'}" loading="lazy">
                    <div class="gallery-overlay">
                        <span>${p.caption || 'राजलक्ष्मी वाटर बोरिंग'}</span>
                    </div>
                `;
                galleryGrid.appendChild(item);
            });
        }

        // 3. Fetch & Apply Dynamic Videos
        const { data: videos } = await supabase.from("gallery_videos").select("*").order("created_at", { ascending: false });
        const videoSection = document.getElementById("dynamic-videos-container");
        if (videos && videos.length > 0 && videoSection) {
            videoSection.innerHTML = "";
            videos.forEach(v => {
                const vCard = document.createElement("div");
                vCard.className = "video-card";
                vCard.innerHTML = `
                    <video src="${v.video_url}" controls preload="metadata" style="width:100%; border-radius:8px;"></video>
                    <p style="margin-top:0.5rem; font-weight:600;">${v.title}</p>
                `;
                videoSection.appendChild(vCard);
            });
        }
    } catch (err) {
        console.warn("Dynamic sync fallback to static defaults:", err);
    }
})();