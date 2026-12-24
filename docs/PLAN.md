# Proje 23 – Kişisel Finans Yönetim Sistemi · Plan

## Kararlar
- **Stack:** React 18 (Vite) + saf CSS · Node/Express · SQLite (`node:sqlite`, kurulum yok) · bcryptjs + JWT
- **Arayüz:** yalnızca İngilizce (çeviri altyapısı yok, metinler doğrudan component içinde), koyu tema yok.
- **Kod stili:** öğrenci projesi olduğu için sade: az dosya, kısa component'ler, tek `index.css`.
- **Roller:** `admin`, `moderator`, `user`
- **Grafikler:** kütüphane yok, `<canvas>` + vanilla JS (formda vanilla JS puanı var)
- **Gereksinim:** Node ≥ 22.13

## Git akışı (her adım için)
Her yeni adım `main` branch'inden yeni branch açılarak yapılır:
```bash
git switch main && git pull               # güncel main
git switch -c feature/NN-adim-adi         # yeni branch
# ... geliştirme ...
git add . && git commit -m "..."
git push -u origin feature/NN-adim-adi
# GitHub'da Pull Request -> main'e merge
```

## Değerlendirme formu eşlemesi
| Kriter (puan) | Karşılayan adımlar |
|---|---|
| İçerik / HTML-CSS-React-Vanilla JS (25) | Tümü, özellikle 10 (canvas grafikler), vanilla JS `utils/` |
| Doğru çalışma (15) | Her adımın "Bitti sayılır" maddeleri |
| Kayıt-giriş, güvenlik (5) | 3, 4 |
| Uyarı mekanizmaları (5) | 4 (Toast, ConfirmModal), 7, 9, 11 |
| DB & CRUD (10) | 2, 6–9, 12 |
| Roller (10) | 3, 12 |
| Component/props/state (10) | 4–13 (20+ component, Context'ler, custom hook'lar) |
| Dokümantasyon (10) | README her adımda güncellenir, 13'te son hali |
| Kullanıcı dostu (10) | 5, 13 (responsive, boş durumlar, anlaşılır uyarılar) |

---

## Adımlar

### ✅ 1 · Proje iskeleti — `feature/01-project-scaffold`
Kök `package.json` (concurrently), `server/` Express + `/api/health`, `client/` Vite React + proxy, `.gitignore`, README.
Commit: `chore: project scaffold (React + Vite client, Express server)`

### ✅ 2 · Veritabanı — `feature/02-database`
- `server/src/db/database.js`: `DatabaseSync` bağlantısı, `PRAGMA foreign_keys = ON`
- `server/src/db/schema.sql`: `users(id, name, email UNIQUE, password_hash, role, is_active, currency, created_at)`, `categories(id, user_id NULL=varsayılan, name, type income/expense, color, icon)`, `transactions(id, user_id, category_id, type, amount, description, date)`, `budgets(id, user_id, category_id, period monthly/yearly, amount, start_date)`, `goals(id, user_id, title, target_amount, current_amount, deadline, status)`, `goal_contributions`, `bills(id, user_id, title, amount, due_date, recurrence none/monthly/yearly, is_paid, category_id)`, `notifications(id, user_id, type, message, is_read, created_at)`, `settings(key, value)`, `activity_logs(id, user_id, action, created_at)`
- `server/src/db/seed.js`: demo hesaplar (`admin@fintrack.com`, `moderator@…`, `user@…`, şifre `Password123`), varsayılan kategoriler, son 6 ayın örnek işlemleri
- **Bitti:** `npm run seed` hatasız, db dosyası oluşur

### ✅ 3 · Auth API — `feature/03-auth-api`
- `routes/authRoutes.js`: `POST /register`, `POST /login`, `GET /me`
- `middleware/authMiddleware.js`: `requireAuth` (JWT doğrula, pasif kullanıcıyı reddet), `requireRole(...roles)`
- `utils/validators.js`: e-posta, şifre gücü (min 8, harf+rakam)
- Hatalar anlaşılır mesajla: "Bu e-posta zaten kayıtlı", "Hesabınız devre dışı"
- **Bitti:** Postman/curl ile kayıt → giriş → `/me` çalışır, yanlış şifre 401

### ✅ 4 · Auth arayüzü & uyarı altyapısı — `feature/04-auth-ui`
- `api/apiClient.js`: fetch sarmalayıcı (token ekler, 401'de çıkış)
- Context'ler: `AuthContext`, `ToastContext` (dil/tema context'i yok)
- Component'ler: `Toast`, `ConfirmModal`, `FormInput` (props: label, error…), `Button`, `AppLayout` (sayfa geçişi ve rol kontrolü)
- Sayfalar: `LoginPage`, `RegisterPage` (anlık doğrulama, şifre gücü göstergesi, şifre göster/gizle)
- **Bitti:** kayıt/giriş/çıkış arayüzden çalışır, hatalar toast ile görünür

### ✅ 5 · Layout & Dashboard — `feature/05-layout-dashboard`
- `Sidebar` (role göre menü), `Navbar` (bildirim zili, kullanıcı, çıkış), `AppLayout`
- (tema yok)
- `GET /api/dashboard/summary`: bu ay gelir/gider/bakiye, son işlemler
- `DashboardPage`: `StatCard` ×4, son işlemler listesi
- **Bitti:** girişten sonra dashboard açılır

### ✅ 6 · Gelir/Gider — `feature/06-transactions`
- API: `/api/transactions` CRUD (+ filtre: tarih, tür, kategori, arama; sayfalama), `/api/categories` CRUD
- UI: `TransactionsPage`, `TransactionForm` (modal, ekle/düzenle), `TransactionTable`, `FilterBar`, `CategoryManager`
- Uyarılar: silme onayı, negatif/boş tutar engeli, kullanılan kategori silinemez mesajı
- **Bitti:** 4 CRUD işlemi arayüzden çalışır, toplamlar güncellenir

### ✅ 7 · Bütçeler — `feature/07-budgets`
- API: `/api/budgets` CRUD, harcanan tutar hesaplı döner
- UI: `BudgetsPage`, `BudgetCard` + `ProgressBar` (yeşil <80%, sarı 80–100%, kırmızı >100%)
- İşlem eklerken bütçe %80/%100'ü geçerse uyarı + bildirim kaydı
- **Bitti:** bütçe aşıldığında kullanıcı uyarılır

### ✅ 8 · Finansal hedefler — `feature/08-goals`
- API: `/api/goals` CRUD, `POST /api/goals/:id/contributions`
- UI: `GoalsPage`, `GoalCard` (ilerleme halkası), "ayda biriktirmen gereken: X" hesabı (vanilla JS util), %25/50/75/100 kilometre taşı bildirimi
- **Bitti:** katkı eklenince ilerleme ve aylık hedef güncellenir

### ✅ 9 · Faturalar — `feature/09-bills`
- API: `/api/bills` CRUD, `PATCH /:id/pay` (ödenince işlem kaydı oluşturur, tekrarlıysa sonraki vadeyi açar)
- UI: `BillsPage`, yaklaşan (≤3 gün) / gecikmiş rozetleri
- **Bitti:** vadesi yaklaşan fatura dashboard'da uyarı olarak görünür

### ✅ 10 · Raporlar — `feature/10-reports`
- `utils/charts.js` (vanilla JS canvas): `drawPieChart`, `drawBarChart`, `drawLineChart` (tooltip, legend, animasyon)
- React sarmalayıcı: `ChartCanvas` (useRef + useEffect)
- API: `/api/reports/by-category`, `/monthly`
- UI: `ReportsPage`, tarih aralığı seçimi, CSV dışa aktarma
- **Bitti:** 3 grafik doğru veriyle çizilir

### ✅ 11 · Bildirim merkezi — `feature/11-notifications`
- API: `/api/notifications` listele, okundu yap, sil; giriş yapınca vade/bütçe kontrolü
- UI: Navbar zil rozeti, `NotificationDropdown`, `NotificationsPage`
- **Bitti:** bütçe/hedef/fatura olayları bildirime düşer

### ✅ 12 · Admin & Moderatör paneli — `feature/12-admin-panel`
- API `/api/admin/*`: kullanıcı listesi, aktif/pasif (admin+moderator), rol değiştirme ve silme (sadece admin, kendini silemez), sistem ayarları (varsayılan para birimi, kayıt açık/kapalı, bütçe uyarı eşiği), platform analitiği (kullanıcı sayısı, aylık işlem trendi), aktivite logları
- UI: `AdminDashboard`, `UserManagement`, `SystemSettings`, `ActivityLog`
- **Bitti:** her rol yalnızca yetkili olduğu sayfaları görür; yetkisiz erişimde uyarı

### ✅ 13 · Profil, cilalama, README — `feature/13-polish-docs`
- `ProfilePage`: bilgi güncelleme, şifre değiştirme, para birimi seçimi
- Responsive (mobil sidebar), boş durum ekranları, yükleniyor iskeletleri, 404 sayfası
- Tüm dosyalarda yorum satırı kontrolü, README: özellikler, demo hesaplar, ekran görüntüleri, API listesi
- **Bitti:** Chrome ve Edge'de baştan sona demo akışı sorunsuz
