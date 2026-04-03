# Mini LMS (Expo + TypeScript + Expo Router)

Production-ready Mini‑LMS mobile app built with:

- **Expo (SDK 54)** + **React Native**
- **TypeScript (strict mode)**
- **Expo Router** navigation
- **NativeWind** (Tailwind CSS)
- **AsyncStorage** + **Expo SecureStore**
- **FreeAPI** backend: `https://api.freeapi.app/` ([docs](https://api.freeapi.app/swagger))

## Setup

```bash
npm install
npx expo start --clear
```

Styling uses **NativeWind v4**: `global.css` is imported in `app/_layout.tsx` and Metro is wrapped with `nativewind/metro` in `metro.config.js`. If `className` styles look missing, restart with `--clear`.

## Architecture

Key directories:

- `app/`: Expo Router routes (tabs, auth, course details, WebView content)
- `screens/`: UI screens (Catalog, Details, WebView, Auth, Profile)
- `store/`: Context API global state (Auth, Courses, Bookmarks, Network, Notifications)
- `services/`: API layer (Axios instance + token refresh) and storage helpers
- `components/`: small reusable pieces (see below)
- `constants/`: app constants (API base URL)

### Components (easy to read)

- `components/ui/` — layout + inputs: `Screen`, `PageHeader`, `TextField`, `PrimaryButton`
- `components/course/` — `CourseCard` (list row)
- `components/bookmark/` — `BookmarkListItem`
- `components/profile/` — `StatBox`
- `OfflineBanner.tsx` — network status strip

Screens stay thin: they wire **Context** + compose components.

**Theme:** indigo `brand-*` tokens in `tailwind.config.js` (buttons, tabs, cards) for a consistent LMS look on every screen.

## Features implemented

### Authentication & user management

- Login/Register via `/api/v1/users/*` (FreeAPI)
- Tokens stored securely with **Expo SecureStore**
- Auto-login on restart (cached user + fetch current user)
- Logout clears tokens + cached user
- **Token refresh handling** via Axios interceptors calling `/api/v1/users/refresh-token`

### Profile

- User details (username/email)
- Local profile image selection (device gallery)
- Stats: enrolled count, bookmarks count
- Progress: lesson-based and computed from real state as `completedLessons / totalLessons * 100`

### Course catalog

- Instructors: `/api/v1/public/randomusers`
- Courses: `/api/v1/public/randomproducts`
- List includes thumbnail/title/description/instructor
- Bookmark toggle (stored locally)
- Search
- Pull-to-refresh + pagination (load more)

### Course details

- Full course info
- Enroll action with persisted enrollment state
- Bookmark toggle

### WebView integration

- Loads a **local HTML template**
- Passes data to WebView via **injected JS** and **postMessage**

### Native features

- Local notification when user bookmarks **5+** courses
- Local notification when user returns after **24 hours** of inactivity

### Reliability / UX

- Offline banner (NetInfo) shown in tabs layout
- API timeout + basic retry logic (Axios)

## Missing / pending for full assignment coverage

- Persist profile image to storage/backend (currently local runtime state only).
- True course completion tracking (progress per lesson/video) beyond enrollment ratio.
- Explicit token refresh fallback UX (session-expired handling screen/flow).
- Dedicated WebView native-to-web interactive actions (currently data handoff + rendering).
- Retry button UI on failed list/detail fetch (network retry exists in API layer).
- Tests (Jest/RTL) and optional bonus integrations (Sentry, React Hook Form + Zod, Reanimated, AI).
- APK artifact and demo video are still manual deliverables.

## Notes

- FreeAPI backend is periodically reset; for stable testing consider self-hosting (see FreeAPI repo docs).

