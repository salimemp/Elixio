import json
import os

# PWA translations
pwa_translations = {
    "en": {
        "installTitle": "Install Elixio App",
        "installDescription": "Get the full app experience with offline access and faster performance.",
        "install": "Install",
        "notNow": "Not Now"
    },
    "es": {
        "installTitle": "Instalar aplicación Elixio",
        "installDescription": "Obtén la experiencia completa de la aplicación con acceso sin conexión y mayor rendimiento.",
        "install": "Instalar",
        "notNow": "Ahora no"
    },
    "fr": {
        "installTitle": "Installer l'application Elixio",
        "installDescription": "Profitez de l'expérience complète de l'application avec accès hors ligne et performances améliorées.",
        "install": "Installer",
        "notNow": "Pas maintenant"
    },
    "de": {
        "installTitle": "Elixio-App installieren",
        "installDescription": "Erhalten Sie das vollständige App-Erlebnis mit Offline-Zugriff und besserer Leistung.",
        "install": "Installieren",
        "notNow": "Nicht jetzt"
    },
    "tr": {
        "installTitle": "Elixio Uygulamasını Yükle",
        "installDescription": "Çevrimdışı erişim ve daha hızlı performans ile tam uygulama deneyimi edinin.",
        "install": "Yükle",
        "notNow": "Şimdi Değil"
    },
    "zh": {
        "installTitle": "安装 Elixio 应用",
        "installDescription": "获取完整的应用体验，支持离线访问和更快的性能。",
        "install": "安装",
        "notNow": "暂不安装"
    },
    "ja": {
        "installTitle": "Elixioアプリをインストール",
        "installDescription": "オフラインアクセスと高速パフォーマンスで完全なアプリ体験を取得します。",
        "install": "インストール",
        "notNow": "今はしない"
    },
    "ko": {
        "installTitle": "Elixio 앱 설치",
        "installDescription": "오프라인 액세스 및 더 빠른 성능으로 완전한 앱 경험을 얻으세요.",
        "install": "설치",
        "notNow": "나중에"
    },
    "ms": {
        "installTitle": "Pasang Aplikasi Elixio",
        "installDescription": "Dapatkan pengalaman aplikasi penuh dengan akses luar talian dan prestasi lebih pantas.",
        "install": "Pasang",
        "notNow": "Tidak Sekarang"
    },
    "ar": {
        "installTitle": "تثبيت تطبيق Elixio",
        "installDescription": "احصل على تجربة التطبيق الكاملة مع الوصول دون اتصال وأداء أسرع.",
        "install": "تثبيت",
        "notNow": "ليس الآن"
    },
    "he": {
        "installTitle": "התקן את אפליקציית Elixio",
        "installDescription": "קבל את חוויית האפליקציה המלאה עם גישה לא מקוונת וביצועים מהירים יותר.",
        "install": "התקן",
        "notNow": "לא עכשיו"
    },
    "hi": {
        "installTitle": "Elixio ऐप इंस्टॉल करें",
        "installDescription": "ऑफ़लाइन एक्सेस और तेज़ प्रदर्शन के साथ पूर्ण ऐप अनुभव प्राप्त करें।",
        "install": "इंस्टॉल करें",
        "notNow": "अभी नहीं"
    },
    "ta": {
        "installTitle": "Elixio பயன்பாட்டை நிறுவு",
        "installDescription": "ஆஃப்லைன் அணுகல் மற்றும் வேகமான செயல்திறனுடன் முழு பயன்பாட்டு அனுபவத்தைப் பெறுங்கள்.",
        "install": "நிறுவு",
        "notNow": "இப்போது இல்லை"
    },
    "bn": {
        "installTitle": "Elixio অ্যাপ ইনস্টল করুন",
        "installDescription": "অফলাইন অ্যাক্সেস এবং দ্রুত পারফরম্যান্স সহ সম্পূর্ণ অ্যাপ অভিজ্ঞতা পান।",
        "install": "ইনস্টল করুন",
        "notNow": "এখন নয়"
    },
    "it": {
        "installTitle": "Installa l'app Elixio",
        "installDescription": "Ottieni l'esperienza completa dell'app con accesso offline e prestazioni più veloci.",
        "install": "Installa",
        "notNow": "Non ora"
    }
}

locales_dir = "/home/ubuntu/elixio-marketplace/client/src/locales"

for lang_code, translations in pwa_translations.items():
    file_path = os.path.join(locales_dir, f"{lang_code}.json")
    
    with open(file_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    data["pwa"] = translations
    
    with open(file_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

print("PWA translations added successfully!")
