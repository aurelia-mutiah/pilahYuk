export const ROUTES = {
  LANDING: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  HOME: '/home',
  HISTORY: '/history',
  DASHBOARD: '/dashboard',
  SQUAD: '/squad',
  LEADERBOARD: '/leaderboard',
  PROFILE: '/profile',
  EDUKASI: '/edukasi',
  PANDUAN: '/panduan',
  TENTANG: '/tentang',
}

export const ROUTE_LABELS = {
  [ROUTES.HOME]: 'Deteksi',
  [ROUTES.EDUKASI]: 'Edukasi',
  [ROUTES.PANDUAN]: 'Panduan',
  [ROUTES.TENTANG]: 'Tentang',
  [ROUTES.LOGIN]: 'Masuk',
  [ROUTES.REGISTER]: 'Daftar',
}

export const NAV_ITEMS = [
  { href: '#top', label: 'Beranda', active: true },
  { href: ROUTES.HOME, label: ROUTE_LABELS[ROUTES.HOME] },
  { href: ROUTES.EDUKASI, label: ROUTE_LABELS[ROUTES.EDUKASI] },
  { href: ROUTES.PANDUAN, label: ROUTE_LABELS[ROUTES.PANDUAN] },
  { href: ROUTES.TENTANG, label: ROUTE_LABELS[ROUTES.TENTANG] },
]

// Item dengan icon juga tampil di BottomNav (mobile).
export const APP_NAV_ITEMS = [
  { to: ROUTES.HOME, label: 'Beranda', icon: 'home' },
  { to: ROUTES.HISTORY, label: 'Riwayat', icon: 'history' },
  { to: ROUTES.DASHBOARD, label: 'Statistik' },
  { to: ROUTES.SQUAD, label: 'Squad', icon: 'squad' },
  { to: ROUTES.LEADERBOARD, label: 'Peringkat', icon: 'leaderboard' },
  { to: ROUTES.PROFILE, label: 'Profil', icon: 'profile' },
]
