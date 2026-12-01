"use strict";

document.addEventListener("DOMContentLoaded", function () {
    const supabase = window.getRajlaxmiSupabase ? window.getRajlaxmiSupabase() : null;

    // Elements
    const toast = document.getElementById("admin-toast");
    const loginSection = document.getElementById("login-section");
    const dashboardSection = document.getElementById("dashboard-section");
    const loginForm = document.getElementById("admin-login-form");
    const logoutBtn = document.getElementById("admin-logout-btn");
    const userEmailSpan = document.getElementById("admin-user-email");

    // Forms
    const businessForm = document.getElementById("business-settings-form");
    const ratesForm = document.getElementById("rates-settings-form");
    const photoForm = document.getElementById("photo-upload-form");
    const videoForm = document.getElementById("video-upload-form");

    // Grids
    const photosGrid = document.getElementById("admin-photos-grid");
    const videosGrid = document.getElementById("admin-videos-grid");

    // Toast helper
    function showToast(msg, type = "success") {
        toast.textContent = msg;
        toast.className = `admin-toast ${type}`;
        setTimeout(() => {
            toast.className = "admin-toast";
        }, 4000);
    }

    if (!supabase) {
        showToast("Supabase config not found! Check supabase-config.js", "error");
        return;
    }

    // Tabs logic
    const tabBtns = document.querySelectorAll(".tab-btn");
    const tabContents = document.querySelectorAll(".tab-content");

    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            tabBtns.forEach(b => b.classList.remove("active"));
            tabContents.forEach(c => c.classList.remove("active"));

            btn.classList.add("active");
            const target = document.getElementById(btn.getAttribute("data-tab"));
            if (target) target.classList.add("active");
        });
    });

    // Check Auth State
    async function checkAuth() {
        const { data: { session } } = await supabase.auth.getSession();
        if (session && session.user) {
            userEmailSpan.textContent = `लॉगिन: ${session.user.email}`;
            logoutBtn.style.display = "inline-block";
            loginSection.style.display = "none";
            dashboardSection.style.display = "block";
            loadAllData();
        } else {
            userEmailSpan.textContent = "लॉगिन नहीं है";
            logoutBtn.style.display = "none";
            loginSection.style.display = "block";
            dashboardSection.style.display = "none";
        }
    }

    // Login Handler
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;
        const submitBtn = document.getElementById("login-submit-btn");

        submitBtn.disabled = true;
        submitBtn.textContent = "लॉगिन हो रहा है...";

        try {
            const { data, error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;

            showToast("लॉगिन सफल रहा! Welcome Raju Patel ji.", "success");
            checkAuth();
        } catch (err) {
            showToast("लॉगिन असफल: " + (err.message || "Invalid credentials"), "error");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "लॉगिन करें (Sign In)";
        }
    });

    // Logout Handler
    logoutBtn.addEventListener("click", async function () {
        await supabase.auth.signOut();
        showToast("लॉगआउट हो गया।", "success");
        checkAuth();
    });

    // Load All Data
    function loadAllData() {
        loadSettings();
        loadPhotos();
        loadVideos();
    }

    // 1. Load Settings
    async function loadSettings() {
        try {
            const { data, error } = await supabase.from("site_settings").select("*");
            if (error) throw error;

            const map = {};
            data.forEach(item => { map[item.key] = item.value; });

            if (map.business_name) document.getElementById("setting-business-name").value = map.business_name;
            if (map.business_name_hi) document.getElementById("setting-business-name-hi").value = map.business_name_hi;
            if (map.owner_name) document.getElementById("setting-owner-name").value = map.owner_name;
            if (map.phone) document.getElementById("setting-phone").value = map.phone;
            if (map.whatsapp) document.getElementById("setting-whatsapp").value = map.whatsapp;
            if (map.experience) document.getElementById("setting-experience").value = map.experience;
            if (map.address) document.getElementById("setting-address").value = map.address;
            if (map.working_hours) document.getElementById("setting-working-hours").value = map.working_hours;

            if (map.rate_6inch) document.getElementById("setting-rate-6inch").value = map.rate_6inch;
            if (map.rate_8inch) document.getElementById("setting-rate-8inch").value = map.rate_8inch;
            if (map.rate_custom) document.getElementById("setting-rate-custom").value = map.rate_custom;
        } catch (err) {
            console.error("Settings load error:", err);
        }
    }

    // Save Settings Helper
    async function saveSettingsBatch(settingsObj, btnId, btnText) {
        const btn = document.getElementById(btnId);
        btn.disabled = true;
        btn.textContent = "सेव हो रहा है...";

        try {
            const updates = Object.keys(settingsObj).map(k => ({
                key: k,
                value: settingsObj[k],
                updated_at: new Date().toISOString()
            }));

            const { error } = await supabase.from("site_settings").upsert(updates);
            if (error) throw error;

            showToast("डिटेल्स सफलतापूर्वक सेव हो गई!", "success");
        } catch (err) {
            showToast("सेव करने में त्रुटि: " + err.message, "error");
        } finally {
            btn.disabled = false;
            btn.textContent = btnText;
        }
    }

    // Save Business Settings Form
    businessForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const settings = {
            business_name: document.getElementById("setting-business-name").value.trim(),
            business_name_hi: document.getElementById("setting-business-name-hi").value.trim(),
            owner_name: document.getElementById("setting-owner-name").value.trim(),
            phone: document.getElementById("setting-phone").value.trim(),
            whatsapp: document.getElementById("setting-whatsapp").value.trim(),
            experience: document.getElementById("setting-experience").value.trim(),
            address: document.getElementById("setting-address").value.trim(),
            working_hours: document.getElementById("setting-working-hours").value.trim()
        };
        saveSettingsBatch(settings, "save-business-btn", "💾 बिज़नेस डिटेल्स सेव करें");
    });

    // Save Rates Form
    ratesForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const settings = {
            rate_6inch: document.getElementById("setting-rate-6inch").value.trim(),
            rate_8inch: document.getElementById("setting-rate-8inch").value.trim(),
            rate_custom: document.getElementById("setting-rate-custom").value.trim()
        };
        saveSettingsBatch(settings, "save-rates-btn", "💾 रेट्स सेव करें");
    });

    // 2. Load Photos
    async function loadPhotos() {
        photosGrid.innerHTML = "<p class='loading-text'>फोटोज लोड हो रही हैं...</p>";
        try {
            const { data, error } = await supabase
                .from("gallery_photos")
                .select("*")
                .order("created_at", { ascending: false });

            if (error) throw error;

            if (!data || data.length === 0) {
                photosGrid.innerHTML = "<p class='loading-text'>अभी कोई फोटो नहीं है। ऊपर से नई फोटो अपलोड करें।</p>";
                return;
            }

            photosGrid.innerHTML = "";
            data.forEach(p => {
                const card = document.createElement("div");
                card.className = "admin-item-card";
                card.innerHTML = `
                    <img src="${p.photo_url}" alt="${p.caption || 'Photo'}" class="admin-item-preview" loading="lazy">
                    <div class="admin-item-info">
                        <p class="admin-item-title">${p.caption || 'No caption'}</p>
                        <span class="admin-item-date">${new Date(p.created_at).toLocaleDateString()}</span>
                        <button class="btn-danger-sm delete-photo-btn" data-id="${p.id}" data-path="${p.storage_path || ''}">🗑️ डिलीट करें</button>
                    </div>
                `;
                photosGrid.appendChild(card);
            });

            // Delete buttons
            document.querySelectorAll(".delete-photo-btn").forEach(b => {
                b.addEventListener("click", () => deletePhoto(b.dataset.id, b.dataset.path));
            });
        } catch (err) {
            photosGrid.innerHTML = `<p class='loading-text error'>फोटोज लोड नहीं हो पाईं: ${err.message}</p>`;
        }
    }

    // Upload Photo
    photoForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const fileInput = document.getElementById("photo-file-input");
        const captionInput = document.getElementById("photo-caption-input");
        const btn = document.getElementById("upload-photo-btn");

        if (!fileInput.files || fileInput.files.length === 0) {
            showToast("कृपया एक फोटो फ़ाइल चुनें", "error");
            return;
        }

        const file = fileInput.files[0];
        const caption = captionInput.value.trim();
        const fileExt = file.name.split('.').pop();
        const filePath = `photo_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

        btn.disabled = true;
        btn.textContent = "अपलोड हो रहा है...";

        try {
            // Upload to storage
            const { error: uploadErr } = await supabase.storage.from("gallery").upload(filePath, file);
            if (uploadErr) throw uploadErr;

            // Get Public URL
            const { data: urlData } = supabase.storage.from("gallery").getPublicUrl(filePath);

            // Insert in table
            const { error: dbErr } = await supabase.from("gallery_photos").insert([{
                photo_url: urlData.publicUrl,
                storage_path: filePath,
                caption: caption || "राजलक्ष्मी वाटर बोरिंग"
            }]);

            if (dbErr) throw dbErr;

            showToast("फोटो सफलतापूर्वक अपलोड हो गई!", "success");
            photoForm.reset();
            loadPhotos();
        } catch (err) {
            showToast("अपलोड त्रुटि: " + err.message, "error");
        } finally {
            btn.disabled = false;
            btn.textContent = "📤 फोटो अपलोड करें";
        }
    });

    // Delete Photo
    async function deletePhoto(id, storagePath) {
        if (!confirm("क्या आप वाकई यह फोटो डिलीट करना चाहते हैं?")) return;

        try {
            if (storagePath) {
                await supabase.storage.from("gallery").remove([storagePath]);
            }
            const { error } = await supabase.from("gallery_photos").delete().eq("id", id);
            if (error) throw error;

            showToast("फोटो डिलीट हो गई।", "success");
            loadPhotos();
        } catch (err) {
            showToast("डिलीट करने में त्रुटि: " + err.message, "error");
        }
    }

    // 3. Load Videos
    async function loadVideos() {
        videosGrid.innerHTML = "<p class='loading-text'>वीडियोज़ लोड हो रहे हैं...</p>";
        try {
            const { data, error } = await supabase
                .from("gallery_videos")
                .select("*")
                .order("created_at", { ascending: false });

            if (error) throw error;

            if (!data || data.length === 0) {
                videosGrid.innerHTML = "<p class='loading-text'>अभी कोई वीडियो नहीं है। ऊपर से नया वीडियो जोड़ें।</p>";
                return;
            }

            videosGrid.innerHTML = "";
            data.forEach(v => {
                const card = document.createElement("div");
                card.className = "admin-item-card";
                card.innerHTML = `
                    <video src="${v.video_url}" class="admin-item-preview" controls preload="metadata"></video>
                    <div class="admin-item-info">
                        <p class="admin-item-title">${v.title || 'Untitled Video'}</p>
                        <span class="admin-item-date">${new Date(v.created_at).toLocaleDateString()}</span>
                        <button class="btn-danger-sm delete-video-btn" data-id="${v.id}" data-path="${v.storage_path || ''}">🗑️ डिलीट करें</button>
                    </div>
                `;
                videosGrid.appendChild(card);
            });

            // Delete buttons
            document.querySelectorAll(".delete-video-btn").forEach(b => {
                b.addEventListener("click", () => deleteVideo(b.dataset.id, b.dataset.path));
            });
        } catch (err) {
            videosGrid.innerHTML = `<p class='loading-text error'>वीडियोज़ लोड नहीं हो पाए: ${err.message}</p>`;
        }
    }

    // Upload Video
    videoForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const fileInput = document.getElementById("video-file-input");
        const urlInput = document.getElementById("video-url-input");
        const titleInput = document.getElementById("video-title-input");
        const btn = document.getElementById("upload-video-btn");

        const title = titleInput.value.trim();
        const file = fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
        const directUrl = urlInput.value.trim();

        if (!file && !directUrl) {
            showToast("कृपया कोई वीडियो फ़ाइल चुनें या डायरेक्ट URL डालें", "error");
            return;
        }

        btn.disabled = true;
        btn.textContent = "अपलोड हो रहा है (कृपया प्रतीक्षा करें)...";

        try {
            let finalVideoUrl = directUrl;
            let storagePath = null;

            if (file) {
                const fileExt = file.name.split('.').pop();
                storagePath = `video_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

                const { error: uploadErr } = await supabase.storage.from("videos").upload(storagePath, file);
                if (uploadErr) throw uploadErr;

                const { data: urlData } = supabase.storage.from("videos").getPublicUrl(storagePath);
                finalVideoUrl = urlData.publicUrl;
            }

            const { error: dbErr } = await supabase.from("gallery_videos").insert([{
                title: title,
                video_url: finalVideoUrl,
                storage_path: storagePath
            }]);

            if (dbErr) throw dbErr;

            showToast("वीडियो सफलतापूर्वक जुड़ गया!", "success");
            videoForm.reset();
            loadVideos();
        } catch (err) {
            showToast("वीडियो अपलोड त्रुटि: " + err.message, "error");
        } finally {
            btn.disabled = false;
            btn.textContent = "📤 वीडियो जोड़ें";
        }
    });

    // Delete Video
    async function deleteVideo(id, storagePath) {
        if (!confirm("क्या आप वाकई यह वीडियो डिलीट करना चाहते हैं?")) return;

        try {
            if (storagePath) {
                await supabase.storage.from("videos").remove([storagePath]);
            }
            const { error } = await supabase.from("gallery_videos").delete().eq("id", id);
            if (error) throw error;

            showToast("वीडियो डिलीट हो गया।", "success");
            loadVideos();
        } catch (err) {
            showToast("डिलीट त्रुटि: " + err.message, "error");
        }
    }

    // Initial check
    checkAuth();
});