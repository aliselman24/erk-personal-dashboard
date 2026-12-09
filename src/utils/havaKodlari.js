const HAVA_KODLARI = {
  0: { metin: 'Açık', emoji: '☀️' },
  1: { metin: 'Az bulutlu', emoji: '🌤️' },
  2: { metin: 'Parçalı bulutlu', emoji: '⛅' },
  3: { metin: 'Kapalı', emoji: '☁️' },
  45: { metin: 'Sisli', emoji: '🌫️' },
  48: { metin: 'Kırağılı sis', emoji: '🌫️' },
  51: { metin: 'Hafif çisenti', emoji: '🌦️' },
  53: { metin: 'Çisenti', emoji: '🌦️' },
  55: { metin: 'Yoğun çisenti', emoji: '🌦️' },
  56: { metin: 'Donan çisenti', emoji: '🌧️' },
  57: { metin: 'Donan çisenti', emoji: '🌧️' },
  61: { metin: 'Hafif yağmur', emoji: '🌧️' },
  63: { metin: 'Yağmurlu', emoji: '🌧️' },
  65: { metin: 'Şiddetli yağmur', emoji: '🌧️' },
  66: { metin: 'Donan yağmur', emoji: '🌧️' },
  67: { metin: 'Donan yağmur', emoji: '🌧️' },
  71: { metin: 'Hafif kar', emoji: '🌨️' },
  73: { metin: 'Kar yağışlı', emoji: '🌨️' },
  75: { metin: 'Yoğun kar', emoji: '❄️' },
  77: { metin: 'Kar taneleri', emoji: '🌨️' },
  80: { metin: 'Sağanak yağmur', emoji: '🌧️' },
  81: { metin: 'Sağanak yağmur', emoji: '🌧️' },
  82: { metin: 'Şiddetli sağanak', emoji: '⛈️' },
  85: { metin: 'Sağanak kar', emoji: '🌨️' },
  86: { metin: 'Şiddetli kar sağanağı', emoji: '🌨️' },
  95: { metin: 'Gök gürültülü fırtına', emoji: '⛈️' },
  96: { metin: 'Dolulu fırtına', emoji: '⛈️' },
  99: { metin: 'Şiddetli dolulu fırtına', emoji: '⛈️' },
}

export function havaKoduAcikla(kod) {
  return HAVA_KODLARI[kod] ?? { metin: 'Bilinmiyor', emoji: '🌡️' }
}
