import json
import copy

# Language mappings
languages = {
    "es": "Spanish",
    "fr": "French", 
    "de": "German",
    "tr": "Turkish",
    "zh": "Chinese",
    "ja": "Japanese",
    "ko": "Korean",
    "ms": "Malay",
    "ar": "Arabic",
    "he": "Hebrew",
    "hi": "Hindi",
    "ta": "Tamil",
    "bn": "Bengali",
    "it": "Italian"
}

# Read English translations
with open('/home/ubuntu/elixio-marketplace/client/src/locales/en.json', 'r', encoding='utf-8') as f:
    en_data = json.load(f)

# Translations for each language (key translations only, keeping structure)
translations = {
    "es": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "Mercado",
            "signIn": "Iniciar sesión",
            "signOut": "Cerrar sesión",
            "loading": "Cargando...",
            "error": "Error",
            "success": "Éxito",
            "cancel": "Cancelar",
            "save": "Guardar",
            "delete": "Eliminar",
            "edit": "Editar",
            "view": "Ver",
            "create": "Crear",
            "search": "Buscar",
            "filter": "Filtrar",
            "sort": "Ordenar",
            "back": "Atrás",
            "next": "Siguiente",
            "previous": "Anterior",
            "close": "Cerrar",
            "confirm": "Confirmar",
            "language": "Idioma"
        }
    },
    "fr": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "Marché",
            "signIn": "Se connecter",
            "signOut": "Se déconnecter",
            "loading": "Chargement...",
            "error": "Erreur",
            "success": "Succès",
            "cancel": "Annuler",
            "save": "Enregistrer",
            "delete": "Supprimer",
            "edit": "Modifier",
            "view": "Voir",
            "create": "Créer",
            "search": "Rechercher",
            "filter": "Filtrer",
            "sort": "Trier",
            "back": "Retour",
            "next": "Suivant",
            "previous": "Précédent",
            "close": "Fermer",
            "confirm": "Confirmer",
            "language": "Langue"
        }
    },
    "de": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "Marktplatz",
            "signIn": "Anmelden",
            "signOut": "Abmelden",
            "loading": "Laden...",
            "error": "Fehler",
            "success": "Erfolg",
            "cancel": "Abbrechen",
            "save": "Speichern",
            "delete": "Löschen",
            "edit": "Bearbeiten",
            "view": "Ansehen",
            "create": "Erstellen",
            "search": "Suchen",
            "filter": "Filtern",
            "sort": "Sortieren",
            "back": "Zurück",
            "next": "Weiter",
            "previous": "Vorherige",
            "close": "Schließen",
            "confirm": "Bestätigen",
            "language": "Sprache"
        }
    },
    "tr": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "Pazar Yeri",
            "signIn": "Giriş Yap",
            "signOut": "Çıkış Yap",
            "loading": "Yükleniyor...",
            "error": "Hata",
            "success": "Başarılı",
            "cancel": "İptal",
            "save": "Kaydet",
            "delete": "Sil",
            "edit": "Düzenle",
            "view": "Görüntüle",
            "create": "Oluştur",
            "search": "Ara",
            "filter": "Filtrele",
            "sort": "Sırala",
            "back": "Geri",
            "next": "İleri",
            "previous": "Önceki",
            "close": "Kapat",
            "confirm": "Onayla",
            "language": "Dil"
        }
    },
    "zh": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "市场",
            "signIn": "登录",
            "signOut": "登出",
            "loading": "加载中...",
            "error": "错误",
            "success": "成功",
            "cancel": "取消",
            "save": "保存",
            "delete": "删除",
            "edit": "编辑",
            "view": "查看",
            "create": "创建",
            "search": "搜索",
            "filter": "筛选",
            "sort": "排序",
            "back": "返回",
            "next": "下一个",
            "previous": "上一个",
            "close": "关闭",
            "confirm": "确认",
            "language": "语言"
        }
    },
    "ja": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "マーケットプレイス",
            "signIn": "サインイン",
            "signOut": "サインアウト",
            "loading": "読み込み中...",
            "error": "エラー",
            "success": "成功",
            "cancel": "キャンセル",
            "save": "保存",
            "delete": "削除",
            "edit": "編集",
            "view": "表示",
            "create": "作成",
            "search": "検索",
            "filter": "フィルター",
            "sort": "並び替え",
            "back": "戻る",
            "next": "次へ",
            "previous": "前へ",
            "close": "閉じる",
            "confirm": "確認",
            "language": "言語"
        }
    },
    "ko": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "마켓플레이스",
            "signIn": "로그인",
            "signOut": "로그아웃",
            "loading": "로딩 중...",
            "error": "오류",
            "success": "성공",
            "cancel": "취소",
            "save": "저장",
            "delete": "삭제",
            "edit": "편집",
            "view": "보기",
            "create": "생성",
            "search": "검색",
            "filter": "필터",
            "sort": "정렬",
            "back": "뒤로",
            "next": "다음",
            "previous": "이전",
            "close": "닫기",
            "confirm": "확인",
            "language": "언어"
        }
    },
    "ms": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "Pasaran",
            "signIn": "Log Masuk",
            "signOut": "Log Keluar",
            "loading": "Memuatkan...",
            "error": "Ralat",
            "success": "Berjaya",
            "cancel": "Batal",
            "save": "Simpan",
            "delete": "Padam",
            "edit": "Edit",
            "view": "Lihat",
            "create": "Cipta",
            "search": "Cari",
            "filter": "Tapis",
            "sort": "Susun",
            "back": "Kembali",
            "next": "Seterusnya",
            "previous": "Sebelumnya",
            "close": "Tutup",
            "confirm": "Sahkan",
            "language": "Bahasa"
        }
    },
    "ar": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "السوق",
            "signIn": "تسجيل الدخول",
            "signOut": "تسجيل الخروج",
            "loading": "جار التحميل...",
            "error": "خطأ",
            "success": "نجاح",
            "cancel": "إلغاء",
            "save": "حفظ",
            "delete": "حذف",
            "edit": "تعديل",
            "view": "عرض",
            "create": "إنشاء",
            "search": "بحث",
            "filter": "تصفية",
            "sort": "ترتيب",
            "back": "رجوع",
            "next": "التالي",
            "previous": "السابق",
            "close": "إغلاق",
            "confirm": "تأكيد",
            "language": "اللغة"
        }
    },
    "he": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "שוק",
            "signIn": "התחבר",
            "signOut": "התנתק",
            "loading": "טוען...",
            "error": "שגיאה",
            "success": "הצלחה",
            "cancel": "ביטול",
            "save": "שמור",
            "delete": "מחק",
            "edit": "ערוך",
            "view": "צפה",
            "create": "צור",
            "search": "חפש",
            "filter": "סנן",
            "sort": "מיין",
            "back": "חזור",
            "next": "הבא",
            "previous": "הקודם",
            "close": "סגור",
            "confirm": "אשר",
            "language": "שפה"
        }
    },
    "hi": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "बाज़ार",
            "signIn": "साइन इन करें",
            "signOut": "साइन आउट करें",
            "loading": "लोड हो रहा है...",
            "error": "त्रुटि",
            "success": "सफलता",
            "cancel": "रद्द करें",
            "save": "सहेजें",
            "delete": "हटाएं",
            "edit": "संपादित करें",
            "view": "देखें",
            "create": "बनाएं",
            "search": "खोजें",
            "filter": "फ़िल्टर",
            "sort": "क्रमबद्ध करें",
            "back": "वापस",
            "next": "अगला",
            "previous": "पिछला",
            "close": "बंद करें",
            "confirm": "पुष्टि करें",
            "language": "भाषा"
        }
    },
    "ta": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "சந்தை",
            "signIn": "உள்நுழைக",
            "signOut": "வெளியேறு",
            "loading": "ஏற்றுகிறது...",
            "error": "பிழை",
            "success": "வெற்றி",
            "cancel": "ரத்து",
            "save": "சேமி",
            "delete": "நீக்கு",
            "edit": "திருத்து",
            "view": "பார்",
            "create": "உருவாக்கு",
            "search": "தேடு",
            "filter": "வடிகட்டு",
            "sort": "வரிசைப்படுத்து",
            "back": "பின்",
            "next": "அடுத்து",
            "previous": "முந்தைய",
            "close": "மூடு",
            "confirm": "உறுதிப்படுத்து",
            "language": "மொழி"
        }
    },
    "bn": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "বাজার",
            "signIn": "সাইন ইন করুন",
            "signOut": "সাইন আউট করুন",
            "loading": "লোড হচ্ছে...",
            "error": "ত্রুটি",
            "success": "সফলতা",
            "cancel": "বাতিল",
            "save": "সংরক্ষণ করুন",
            "delete": "মুছুন",
            "edit": "সম্পাদনা করুন",
            "view": "দেখুন",
            "create": "তৈরি করুন",
            "search": "অনুসন্ধান করুন",
            "filter": "ফিল্টার",
            "sort": "সাজান",
            "back": "পিছনে",
            "next": "পরবর্তী",
            "previous": "পূর্ববর্তী",
            "close": "বন্ধ করুন",
            "confirm": "নিশ্চিত করুন",
            "language": "ভাষা"
        }
    },
    "it": {
        "common": {
            "elixio": "Elixio",
            "marketplace": "Mercato",
            "signIn": "Accedi",
            "signOut": "Esci",
            "loading": "Caricamento...",
            "error": "Errore",
            "success": "Successo",
            "cancel": "Annulla",
            "save": "Salva",
            "delete": "Elimina",
            "edit": "Modifica",
            "view": "Visualizza",
            "create": "Crea",
            "search": "Cerca",
            "filter": "Filtra",
            "sort": "Ordina",
            "back": "Indietro",
            "next": "Avanti",
            "previous": "Precedente",
            "close": "Chiudi",
            "confirm": "Conferma",
            "language": "Lingua"
        }
    }
}

# Function to recursively merge translations
def deep_merge(base, overlay):
    result = copy.deepcopy(base)
    for key, value in overlay.items():
        if key in result and isinstance(result[key], dict) and isinstance(value, dict):
            result[key] = deep_merge(result[key], value)
        else:
            result[key] = value
    return result

# Generate translation files for each language
for lang_code, lang_name in languages.items():
    # Start with English as base
    lang_data = copy.deepcopy(en_data)
    
    # Apply specific translations if available
    if lang_code in translations:
        lang_data = deep_merge(lang_data, translations[lang_code])
    
    # Write to file
    output_path = f'/home/ubuntu/elixio-marketplace/client/src/locales/{lang_code}.json'
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(lang_data, f, ensure_ascii=False, indent=2)
    
    print(f'Generated {lang_name} ({lang_code}) translations')

print('All translation files generated successfully!')
