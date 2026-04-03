import type { PropsWithChildren } from "react";
import { AuthProvider } from "./auth/AuthContext";
import { BookmarksProvider } from "./bookmarks/BookmarksContext";
import { CoursesProvider } from "./courses/CoursesContext";
import { EnrollmentsProvider } from "./enrollments/EnrollmentsContext";
import { NetworkProvider } from "./network/NetworkContext";
import { NotificationsProvider } from "./notifications/NotificationsProvider";
import { CourseProgressProvider } from "./progress/CourseProgressContext";
import { PreferencesProvider } from "./preferences/PreferencesContext";

export function Providers({ children }: PropsWithChildren) {
  return (
    <NetworkProvider>
      <AuthProvider>
        <CoursesProvider>
          <EnrollmentsProvider>
            <CourseProgressProvider>
                  <BookmarksProvider>
                    <PreferencesProvider>
                      <NotificationsProvider>{children}</NotificationsProvider>
                    </PreferencesProvider>
                  </BookmarksProvider>
            </CourseProgressProvider>
          </EnrollmentsProvider>
        </CoursesProvider>
      </AuthProvider>
    </NetworkProvider>
  );
}

