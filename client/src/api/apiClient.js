/**
 * apiClient.js – sunucuyla konuşan TEK dosya.
 * Bütün sayfalar istekleri buradan yapar: api.get / api.post / api.put / api.patch / api.delete
 * fetch bir Promise döndürür, bu yüzden .then() ve .catch() kullanılır.
 */

// Giriş yapınca sunucudan gelen "token" tarayıcıda bu isimle saklanır
const TOKEN_KEY = 'fintrack_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY), // token'ı oku
  set: (token) => localStorage.setItem(TOKEN_KEY, token), // token'ı kaydet
  clear: () => localStorage.removeItem(TOKEN_KEY), // çıkış yapınca sil
};

// method: 'GET', 'POST' ...   url: '/goals' gibi   body: gönderilecek bilgi
function request(method, url, body) {
  const token = tokenStorage.get();
  const headers = { 'Content-Type': 'application/json' }; // "JSON gönderiyorum"
  // Token varsa sunucuya "ben giriş yapmış kullanıcıyım" bilgisi gönderilir
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(`/api${url}`, {
    method: method,
    headers: headers,
    body: body ? JSON.stringify(body) : undefined, // nesne yazıya çevrilir
  })
    .catch(() => {
      // Buraya sadece sunucuya hiç ulaşılamazsa düşülür
      throw new Error('Cannot reach the server. Is the API running?');
    })
    .then((response) =>
      response
        .json() // gelen cevap nesneye çevrilir
        .catch(() => ({})) // cevap boşsa boş nesne kabul edilir
        .then((data) => {
          // fetch, 404 gibi hatalarda kendisi hata vermez; response.ok ile kontrol edilir
          if (!response.ok) {
            // 401: oturum süresi dolmuş; token silinir ve giriş ekranına dönülür
            if (response.status === 401 && token && !url.startsWith('/auth/login')) {
              tokenStorage.clear();
              window.location.reload();
            }
            throw new Error(data.message || 'Something went wrong');
          }
          return data; // sayfadaki .then() bu veriyi alır
        })
    );
}

const api = {
  get: (url) => request('GET', url), // listele / oku
  post: (url, body) => request('POST', url, body), // yeni kayıt ekle
  put: (url, body) => request('PUT', url, body), // kaydın tamamını güncelle
  patch: (url, body) => request('PATCH', url, body), // kaydın bir kısmını güncelle
  delete: (url) => request('DELETE', url), // sil
};

export default api;
