import json
import os

analytics_trans = {
    "en": {
        "analytics": {
            "title": "Analytics Dashboard",
            "subtitle": "Track your performance and sales metrics",
            "last7Days": "Last 7 Days",
            "last30Days": "Last 30 Days",
            "thisMonth": "This Month",
            "totalRevenue": "Total Revenue",
            "totalSales": "Total Sales",
            "avgOrderValue": "Avg Order Value",
            "totalProducts": "Total Products",
            "allTime": "All time",
            "perTransaction": "Per transaction",
            "activeProducts": "Active products",
            "revenueTrend": "Revenue Trend",
            "salesByCategory": "Sales by Category",
            "topProducts": "Top Performing Products",
            "revenue": "Revenue ($)",
            "sales": "Sales"
        }
    },
    "es": {"analytics": {"title": "Panel de Análisis", "subtitle": "Seguimiento de rendimiento y ventas", "last7Days": "Últimos 7 Días", "last30Days": "Últimos 30 Días", "thisMonth": "Este Mes", "totalRevenue": "Ingresos Totales", "totalSales": "Ventas Totales", "avgOrderValue": "Valor Promedio", "totalProducts": "Productos Totales", "allTime": "Todo el tiempo", "perTransaction": "Por transacción", "activeProducts": "Productos activos", "revenueTrend": "Tendencia de Ingresos", "salesByCategory": "Ventas por Categoría", "topProducts": "Productos Más Vendidos", "revenue": "Ingresos ($)", "sales": "Ventas"}},
    "fr": {"analytics": {"title": "Tableau de Bord Analytique", "subtitle": "Suivez vos performances et ventes", "last7Days": "7 Derniers Jours", "last30Days": "30 Derniers Jours", "thisMonth": "Ce Mois", "totalRevenue": "Revenu Total", "totalSales": "Ventes Totales", "avgOrderValue": "Valeur Moyenne", "totalProducts": "Produits Totaux", "allTime": "Tout le temps", "perTransaction": "Par transaction", "activeProducts": "Produits actifs", "revenueTrend": "Tendance des Revenus", "salesByCategory": "Ventes par Catégorie", "topProducts": "Produits les Plus Vendus", "revenue": "Revenu ($)", "sales": "Ventes"}},
    "de": {"analytics": {"title": "Analyse-Dashboard", "subtitle": "Verfolgen Sie Ihre Leistung und Verkäufe", "last7Days": "Letzte 7 Tage", "last30Days": "Letzte 30 Tage", "thisMonth": "Dieser Monat", "totalRevenue": "Gesamtumsatz", "totalSales": "Gesamtverkäufe", "avgOrderValue": "Durchschnittswert", "totalProducts": "Gesamtprodukte", "allTime": "Alle Zeit", "perTransaction": "Pro Transaktion", "activeProducts": "Aktive Produkte", "revenueTrend": "Umsatztrend", "salesByCategory": "Verkäufe nach Kategorie", "topProducts": "Top-Produkte", "revenue": "Umsatz ($)", "sales": "Verkäufe"}},
    "tr": {"analytics": {"title": "Analiz Paneli", "subtitle": "Performans ve satışlarınızı takip edin", "last7Days": "Son 7 Gün", "last30Days": "Son 30 Gün", "thisMonth": "Bu Ay", "totalRevenue": "Toplam Gelir", "totalSales": "Toplam Satış", "avgOrderValue": "Ortalama Değer", "totalProducts": "Toplam Ürün", "allTime": "Tüm zamanlar", "perTransaction": "İşlem başına", "activeProducts": "Aktif ürünler", "revenueTrend": "Gelir Trendi", "salesByCategory": "Kategoriye Göre Satışlar", "topProducts": "En İyi Ürünler", "revenue": "Gelir ($)", "sales": "Satışlar"}},
    "zh": {"analytics": {"title": "分析仪表板", "subtitle": "跟踪您的表现和销售指标", "last7Days": "最近7天", "last30Days": "最近30天", "thisMonth": "本月", "totalRevenue": "总收入", "totalSales": "总销售额", "avgOrderValue": "平均订单价值", "totalProducts": "总产品数", "allTime": "所有时间", "perTransaction": "每笔交易", "activeProducts": "活跃产品", "revenueTrend": "收入趋势", "salesByCategory": "按类别销售", "topProducts": "热门产品", "revenue": "收入 ($)", "sales": "销售"}},
    "ja": {"analytics": {"title": "分析ダッシュボード", "subtitle": "パフォーマンスと売上を追跡", "last7Days": "過去7日間", "last30Days": "過去30日間", "thisMonth": "今月", "totalRevenue": "総収益", "totalSales": "総売上", "avgOrderValue": "平均注文額", "totalProducts": "総製品数", "allTime": "全期間", "perTransaction": "取引あたり", "activeProducts": "アクティブ製品", "revenueTrend": "収益トレンド", "salesByCategory": "カテゴリ別売上", "topProducts": "トップ製品", "revenue": "収益 ($)", "sales": "売上"}},
    "ko": {"analytics": {"title": "분석 대시보드", "subtitle": "성과 및 판매 지표 추적", "last7Days": "최근 7일", "last30Days": "최근 30일", "thisMonth": "이번 달", "totalRevenue": "총 수익", "totalSales": "총 판매", "avgOrderValue": "평균 주문 금액", "totalProducts": "총 제품 수", "allTime": "전체 기간", "perTransaction": "거래당", "activeProducts": "활성 제품", "revenueTrend": "수익 추세", "salesByCategory": "카테고리별 판매", "topProducts": "인기 제품", "revenue": "수익 ($)", "sales": "판매"}},
    "ms": {"analytics": {"title": "Papan Pemuka Analitik", "subtitle": "Jejaki prestasi dan jualan anda", "last7Days": "7 Hari Lepas", "last30Days": "30 Hari Lepas", "thisMonth": "Bulan Ini", "totalRevenue": "Jumlah Pendapatan", "totalSales": "Jumlah Jualan", "avgOrderValue": "Nilai Purata", "totalProducts": "Jumlah Produk", "allTime": "Sepanjang masa", "perTransaction": "Setiap transaksi", "activeProducts": "Produk aktif", "revenueTrend": "Trend Pendapatan", "salesByCategory": "Jualan mengikut Kategori", "topProducts": "Produk Teratas", "revenue": "Pendapatan ($)", "sales": "Jualan"}},
    "ar": {"analytics": {"title": "لوحة التحليلات", "subtitle": "تتبع أدائك ومبيعاتك", "last7Days": "آخر 7 أيام", "last30Days": "آخر 30 يومًا", "thisMonth": "هذا الشهر", "totalRevenue": "إجمالي الإيرادات", "totalSales": "إجمالي المبيعات", "avgOrderValue": "متوسط القيمة", "totalProducts": "إجمالي المنتجات", "allTime": "كل الوقت", "perTransaction": "لكل معاملة", "activeProducts": "المنتجات النشطة", "revenueTrend": "اتجاه الإيرادات", "salesByCategory": "المبيعات حسب الفئة", "topProducts": "المنتجات الأكثر مبيعًا", "revenue": "الإيرادات ($)", "sales": "المبيعات"}},
    "he": {"analytics": {"title": "לוח בקרה אנליטי", "subtitle": "עקוב אחר הביצועים והמכירות שלך", "last7Days": "7 ימים אחרונים", "last30Days": "30 ימים אחרונים", "thisMonth": "החודש", "totalRevenue": "סך ההכנסות", "totalSales": "סך המכירות", "avgOrderValue": "ערך ממוצע", "totalProducts": "סך המוצרים", "allTime": "כל הזמנים", "perTransaction": "לעסקה", "activeProducts": "מוצרים פעילים", "revenueTrend": "מגמת הכנסות", "salesByCategory": "מכירות לפי קטגוריה", "topProducts": "מוצרים מובילים", "revenue": "הכנסות ($)", "sales": "מכירות"}},
    "hi": {"analytics": {"title": "विश्लेषण डैशबोर्ड", "subtitle": "अपने प्रदर्शन और बिक्री को ट्रैक करें", "last7Days": "पिछले 7 दिन", "last30Days": "पिछले 30 दिन", "thisMonth": "इस महीने", "totalRevenue": "कुल राजस्व", "totalSales": "कुल बिक्री", "avgOrderValue": "औसत मूल्य", "totalProducts": "कुल उत्पाद", "allTime": "सभी समय", "perTransaction": "प्रति लेनदेन", "activeProducts": "सक्रिय उत्पाद", "revenueTrend": "राजस्व रुझान", "salesByCategory": "श्रेणी के अनुसार बिक्री", "topProducts": "शीर्ष उत्पाद", "revenue": "राजस्व ($)", "sales": "बिक्री"}},
    "ta": {"analytics": {"title": "பகுப்பாய்வு டாஷ்போர்டு", "subtitle": "உங்கள் செயல்திறன் மற்றும் விற்பனையைக் கண்காணிக்கவும்", "last7Days": "கடந்த 7 நாட்கள்", "last30Days": "கடந்த 30 நாட்கள்", "thisMonth": "இந்த மாதம்", "totalRevenue": "மொத்த வருவாய்", "totalSales": "மொத்த விற்பனை", "avgOrderValue": "சராசரி மதிப்பு", "totalProducts": "மொத்த தயாரிப்புகள்", "allTime": "அனைத்து நேரமும்", "perTransaction": "பரிவர்த்தனைக்கு", "activeProducts": "செயலில் உள்ள தயாரிப்புகள்", "revenueTrend": "வருவாய் போக்கு", "salesByCategory": "வகைப்படி விற்பனை", "topProducts": "சிறந்த தயாரிப்புகள்", "revenue": "வருவாய் ($)", "sales": "விற்பனை"}},
    "bn": {"analytics": {"title": "বিশ্লেষণ ড্যাশবোর্ড", "subtitle": "আপনার কর্মক্ষমতা এবং বিক্রয় ট্র্যাক করুন", "last7Days": "গত 7 দিন", "last30Days": "গত 30 দিন", "thisMonth": "এই মাস", "totalRevenue": "মোট রাজস্ব", "totalSales": "মোট বিক্রয়", "avgOrderValue": "গড় মূল্য", "totalProducts": "মোট পণ্য", "allTime": "সব সময়", "perTransaction": "লেনদেন প্রতি", "activeProducts": "সক্রিয় পণ্য", "revenueTrend": "রাজস্ব প্রবণতা", "salesByCategory": "বিভাগ অনুযায়ী বিক্রয়", "topProducts": "শীর্ষ পণ্য", "revenue": "রাজস্ব ($)", "sales": "বিক্রয়"}},
    "it": {"analytics": {"title": "Dashboard Analitica", "subtitle": "Monitora le tue prestazioni e vendite", "last7Days": "Ultimi 7 Giorni", "last30Days": "Ultimi 30 Giorni", "thisMonth": "Questo Mese", "totalRevenue": "Ricavi Totali", "totalSales": "Vendite Totali", "avgOrderValue": "Valore Medio", "totalProducts": "Prodotti Totali", "allTime": "Tutto il tempo", "perTransaction": "Per transazione", "activeProducts": "Prodotti attivi", "revenueTrend": "Tendenza Ricavi", "salesByCategory": "Vendite per Categoria", "topProducts": "Prodotti Più Venduti", "revenue": "Ricavi ($)", "sales": "Vendite"}}
}

locales_dir = "/home/ubuntu/elixio-marketplace/client/src/locales"
for lang_code, translations in analytics_trans.items():
    file_path = os.path.join(locales_dir, f"{lang_code}.json")
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        data.update(translations)
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"Updated {lang_code}.json")
    except Exception as e:
        print(f"Error: {e}")
print("Done!")
