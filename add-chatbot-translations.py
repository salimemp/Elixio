import json
import os

chatbot_trans = {
    "en": {"title": "AI Assistant", "subtitle": "Ask me anything", "welcome": "Hello! How can I help you today?", "placeholder": "Type your message...", "openChat": "Open chat", "closeChat": "Close chat", "clear": "Clear"},
    "es": {"title": "Asistente IA", "subtitle": "Pregúntame lo que quieras", "welcome": "¡Hola! ¿Cómo puedo ayudarte hoy?", "placeholder": "Escribe tu mensaje...", "openChat": "Abrir chat", "closeChat": "Cerrar chat", "clear": "Limpiar"},
    "fr": {"title": "Assistant IA", "subtitle": "Posez-moi une question", "welcome": "Bonjour! Comment puis-je vous aider aujourd'hui?", "placeholder": "Tapez votre message...", "openChat": "Ouvrir le chat", "closeChat": "Fermer le chat", "clear": "Effacer"},
    "de": {"title": "KI-Assistent", "subtitle": "Frag mich etwas", "welcome": "Hallo! Wie kann ich Ihnen heute helfen?", "placeholder": "Geben Sie Ihre Nachricht ein...", "openChat": "Chat öffnen", "closeChat": "Chat schließen", "clear": "Löschen"},
    "tr": {"title": "Yapay Zeka Asistanı", "subtitle": "Bana bir şey sor", "welcome": "Merhaba! Bugün size nasıl yardımcı olabilirim?", "placeholder": "Mesajınızı yazın...", "openChat": "Sohbeti aç", "closeChat": "Sohbeti kapat", "clear": "Temizle"},
    "zh": {"title": "AI助手", "subtitle": "问我任何问题", "welcome": "你好！今天我能帮你什么？", "placeholder": "输入您的消息...", "openChat": "打开聊天", "closeChat": "关闭聊天", "clear": "清除"},
    "ja": {"title": "AIアシスタント", "subtitle": "何でも聞いてください", "welcome": "こんにちは！今日はどのようにお手伝いできますか？", "placeholder": "メッセージを入力...", "openChat": "チャットを開く", "closeChat": "チャットを閉じる", "clear": "クリア"},
    "ko": {"title": "AI 어시스턴트", "subtitle": "무엇이든 물어보세요", "welcome": "안녕하세요! 오늘 무엇을 도와드릴까요?", "placeholder": "메시지를 입력하세요...", "openChat": "채팅 열기", "closeChat": "채팅 닫기", "clear": "지우기"},
    "ms": {"title": "Pembantu AI", "subtitle": "Tanya saya apa sahaja", "welcome": "Hello! Bagaimana saya boleh membantu anda hari ini?", "placeholder": "Taip mesej anda...", "openChat": "Buka sembang", "closeChat": "Tutup sembang", "clear": "Kosongkan"},
    "ar": {"title": "مساعد الذكاء الاصطناعي", "subtitle": "اسألني أي شيء", "welcome": "مرحبا! كيف يمكنني مساعدتك اليوم؟", "placeholder": "اكتب رسالتك...", "openChat": "فتح الدردشة", "closeChat": "إغلاق الدردشة", "clear": "مسح"},
    "he": {"title": "עוזר AI", "subtitle": "שאל אותי כל דבר", "welcome": "שלום! איך אני יכול לעזור לך היום?", "placeholder": "הקלד את ההודעה שלך...", "openChat": "פתח צ'אט", "closeChat": "סגור צ'אט", "clear": "נקה"},
    "hi": {"title": "AI सहायक", "subtitle": "मुझसे कुछ भी पूछें", "welcome": "नमस्ते! आज मैं आपकी कैसे मदद कर सकता हूं?", "placeholder": "अपना संदेश टाइप करें...", "openChat": "चैट खोलें", "closeChat": "चैट बंद करें", "clear": "साफ़ करें"},
    "ta": {"title": "AI உதவியாளர்", "subtitle": "எதையும் கேளுங்கள்", "welcome": "வணக்கம்! இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?", "placeholder": "உங்கள் செய்தியை தட்டச்சு செய்யுங்கள்...", "openChat": "அரட்டையைத் திறக்கவும்", "closeChat": "அரட்டையை மூடவும்", "clear": "அழிக்கவும்"},
    "bn": {"title": "AI সহায়ক", "subtitle": "আমাকে কিছু জিজ্ঞাসা করুন", "welcome": "হ্যালো! আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?", "placeholder": "আপনার বার্তা টাইপ করুন...", "openChat": "চ্যাট খুলুন", "closeChat": "চ্যাট বন্ধ করুন", "clear": "পরিষ্কার করুন"},
    "it": {"title": "Assistente AI", "subtitle": "Chiedimi qualsiasi cosa", "welcome": "Ciao! Come posso aiutarti oggi?", "placeholder": "Digita il tuo messaggio...", "openChat": "Apri chat", "closeChat": "Chiudi chat", "clear": "Cancella"}
}

locales_dir = "/home/ubuntu/elixio-marketplace/client/src/locales"
for lang_code, translations in chatbot_trans.items():
    file_path = os.path.join(locales_dir, f"{lang_code}.json")
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        data['chatbot'] = translations
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"Updated {lang_code}.json")
    except Exception as e:
        print(f"Error: {e}")
print("Done!")
