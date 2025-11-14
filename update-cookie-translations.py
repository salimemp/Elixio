import json
import os

cookie_translations = {
    "es": {"title": "Valoramos Tu Privacidad", "description": "Utilizamos cookies para mejorar tu experiencia de navegación, ofrecer contenido personalizado y analizar nuestro tráfico. Al hacer clic en 'Aceptar Todo', consientes nuestro uso de cookies.", "accept": "Aceptar Todo", "decline": "Rechazar", "close": "Cerrar"},
    "fr": {"title": "Nous Valorisons Votre Vie Privée", "description": "Nous utilisons des cookies pour améliorer votre expérience de navigation, proposer du contenu personnalisé et analyser notre trafic. En cliquant sur 'Tout Accepter', vous consentez à notre utilisation des cookies.", "accept": "Tout Accepter", "decline": "Refuser", "close": "Fermer"},
    "de": {"title": "Wir Schätzen Ihre Privatsphäre", "description": "Wir verwenden Cookies, um Ihr Surferlebnis zu verbessern, personalisierte Inhalte bereitzustellen und unseren Verkehr zu analysieren. Durch Klicken auf 'Alle Akzeptieren' stimmen Sie unserer Verwendung von Cookies zu.", "accept": "Alle Akzeptieren", "decline": "Ablehnen", "close": "Schließen"},
    "tr": {"title": "Gizliliğinize Değer Veriyoruz", "description": "Tarama deneyiminizi geliştirmek, kişiselleştirilmiş içerik sunmak ve trafiğimizi analiz etmek için çerezler kullanıyoruz.", "accept": "Tümünü Kabul Et", "decline": "Reddet", "close": "Kapat"},
    "zh": {"title": "我们重视您的隐私", "description": "我们使用cookie来增强您的浏览体验、提供个性化内容并分析我们的流量。", "accept": "全部接受", "decline": "拒绝", "close": "关闭"},
    "ja": {"title": "プライバシーを大切にします", "description": "閲覧体験を向上させ、パーソナライズされたコンテンツを提供し、トラフィックを分析するためにクッキーを使用しています。", "accept": "すべて受け入れる", "decline": "拒否", "close": "閉じる"},
    "ko": {"title": "귀하의 개인정보를 소중히 여깁니다", "description": "브라우징 경험을 향상시키고, 맞춤형 콘텐츠를 제공하며, 트래픽을 분석하기 위해 쿠키를 사용합니다.", "accept": "모두 수락", "decline": "거부", "close": "닫기"},
    "ms": {"title": "Kami Menghargai Privasi Anda", "description": "Kami menggunakan kuki untuk meningkatkan pengalaman pelayaran anda.", "accept": "Terima Semua", "decline": "Tolak", "close": "Tutup"},
    "ar": {"title": "نحن نقدر خصوصيتك", "description": "نستخدم ملفات تعريف الارتباط لتحسين تجربة التصفح الخاصة بك.", "accept": "قبول الكل", "decline": "رفض", "close": "إغلاق"},
    "he": {"title": "אנו מעריכים את פרטיותך", "description": "אנו משתמשים בעוגיות כדי לשפר את חווית הגלישה שלך.", "accept": "קבל הכל", "decline": "דחה", "close": "סגור"},
    "hi": {"title": "हम आपकी गोपनीयता को महत्व देते हैं", "description": "हम आपके ब्राउज़िंग अनुभव को बेहतर बनाने के लिए कुकीज़ का उपयोग करते हैं।", "accept": "सभी स्वीकार करें", "decline": "अस्वीकार करें", "close": "बंद करें"},
    "ta": {"title": "உங்கள் தனியுரிமையை நாங்கள் மதிக்கிறோம்", "description": "உங்கள் உலாவல் அனுபவத்தை மேம்படுத்த குக்கீகளைப் பயன்படுத்துகிறோம்.", "accept": "அனைத்தையும் ஏற்கவும்", "decline": "நிராகரிக்கவும்", "close": "மூடவும்"},
    "bn": {"title": "আমরা আপনার গোপনীয়তাকে মূল্য দিই", "description": "আমরা আপনার ব্রাউজিং অভিজ্ঞতা উন্নত করতে কুকি ব্যবহার করি।", "accept": "সব গ্রহণ করুন", "decline": "প্রত্যাখ্যান করুন", "close": "বন্ধ করুন"},
    "it": {"title": "Apprezziamo La Tua Privacy", "description": "Utilizziamo i cookie per migliorare la tua esperienza di navigazione.", "accept": "Accetta Tutto", "decline": "Rifiuta", "close": "Chiudi"}
}

locales_dir = "/home/ubuntu/elixio-marketplace/client/src/locales"
for lang_code, translations in cookie_translations.items():
    file_path = os.path.join(locales_dir, f"{lang_code}.json")
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        data['cookie'] = translations
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"Updated {lang_code}.json")
    except Exception as e:
        print(f"Error: {e}")
print("Done!")
