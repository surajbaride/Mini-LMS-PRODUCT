import { useLocalSearchParams } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { WebView } from "react-native-webview";

import { Screen } from "../components/ui/Screen";
import { useCourses } from "../store/courses/CoursesContext";
import { useCourseProgress } from "../store/progress/CourseProgressContext";
import { estimateCourseLessons } from "../utils/courseProgress";
import { colors } from "../constants/theme";
import { STRINGS } from "../constants/strings";

/** Local HTML shown inside WebView; JS reads RN data via postMessage + injected object */
const LOCAL_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif; padding: 16px; background: ${colors.courseContentBg}; margin: 0; }
    h1 { font-size: 22px; margin: 0 0 8px; color: ${colors.courseContentHeading}; }
    .meta { color: ${colors.courseContentMeta}; font-weight: 600; margin: 0 0 16px; }
    .card { border: 1px solid ${colors.courseContentCardBorder}; border-radius: 16px; padding: 16px; background: ${colors.courseContentCardBg}; box-shadow: 0 4px 14px ${colors.courseContentCardShadow}; }
    .btn { margin-top: 14px; width: 100%; border: 0; border-radius: 12px; padding: 12px 14px; font-weight: 700; background: ${colors.brand600}; color: ${colors.white}; }
  </style>
</head>
<body>
  <h1 id="title">${STRINGS.courseContent.html.loadingTitle}</h1>
  <p class="meta" id="meta"></p>
  <div class="card">
    <p id="desc"></p>
    <div style="margin-top:12px"><strong>${STRINGS.courseContent.html.jsonLabel}</strong></div>
    <pre id="payload" style="white-space:pre-wrap;font-size:12px;"></pre>
  </div>
  <button class="btn" id="completeBtn" onclick="completeLesson()">${STRINGS.courseContent.web.completeButton}</button>
  <script>
    function apply(payload) {
      document.getElementById('title').textContent = payload.title || '${STRINGS.courseContent.html.defaultCourseTitle}';
      document.getElementById('meta').textContent = payload.instructorName ? ('${STRINGS.courseContent.html.instructorLabelPrefix}' + payload.instructorName) : '';
      document.getElementById('desc').textContent = payload.description || '';
      document.getElementById('payload').textContent = JSON.stringify(payload, null, 2);
    }
    document.addEventListener('message', function (e) {
      try {
        var data = JSON.parse(e.data);
        if (data && typeof data.title === 'string') apply(data);
      } catch (err) {}
    });
    function completeLesson() {
      try {
        var course = window.__COURSE__ || {};
        var courseId = course.id ?? null;
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'COMPLETE_LESSON', courseId: courseId }));
      } catch (err) {}
    }
    if (window.__COURSE__) apply(window.__COURSE__);
  </script>
</body>
</html>`;

export function CourseContentScreen() {
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const { getById } = useCourses();
  const { getProgress, initializeCourse, markNextLessonComplete } = useCourseProgress();
  const webRef = useRef<WebView>(null);
  const [webError, setWebError] = useState<string | null>(null);
  const [webAttempt, setWebAttempt] = useState(0);

  const course = useMemo(() => (courseId ? getById(courseId) : null), [courseId, getById]);
  const totalLessons = useMemo(() => (course ? estimateCourseLessons(course) : 0), [course]);
  const progress = useMemo(
    () => (course ? getProgress(course.id) : { completedLessons: 0, totalLessons: 0 }),
    [course, getProgress]
  );
  const completedLessons = progress.completedLessons;
  const progressPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const injected = useMemo(() => {
    if (!course) return "";
    const payload = JSON.stringify({
      id: course.id,
      title: course.title,
      description: course.description,
      instructorName: course.instructorName,
    });
    return `window.__COURSE__ = ${payload}; true;`;
  }, [course]);

  if (!course) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-neutral-700">{STRINGS.courseContent.courseNotFound}</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen variant="muted">
      <View className="border-b border-brand-100 bg-white px-5 py-4">
        <View className="mb-2 h-1 w-10 rounded-full bg-brand-600" />
        <Text className="text-xl font-bold text-neutral-900" numberOfLines={2}>
          {course.title}
        </Text>
        <Text className="mt-2 text-sm font-medium text-brand-700">{STRINGS.courseContent.lessonContentTitle}</Text>
        <Text className="mt-2 text-sm text-neutral-700">
          {STRINGS.courseContent.progressLabelPrefix}: {completedLessons}/{totalLessons} lessons ({progressPct}%)
        </Text>
        <View className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-brand-50">
          <View className="h-2.5 rounded-full bg-brand-600" style={{ width: `${progressPct}%` }} />
        </View>
        <Pressable
          onPress={() => {
            void initializeCourse(course.id, totalLessons);
            void markNextLessonComplete(course.id, totalLessons);
          }}
          disabled={completedLessons >= totalLessons}
          className={`mt-3 h-11 items-center justify-center rounded-xl ${
            completedLessons >= totalLessons ? "bg-emerald-600" : "bg-brand-600"
          }`}
        >
          <Text className="font-bold text-white">
            {completedLessons >= totalLessons ? STRINGS.courseContent.courseCompleted : STRINGS.courseContent.markNextLessonComplete}
          </Text>
        </Pressable>
      </View>

      {webError ? (
        <View className="px-5 pt-3">
          <Text className="text-sm font-medium text-red-600">{webError}</Text>
          <Pressable
            onPress={() => {
              setWebError(null);
              setWebAttempt((x) => x + 1);
            }}
            className="mt-3 h-11 items-center justify-center rounded-2xl border-2 border-brand-200 bg-white"
          >
            <Text className="font-bold text-brand-700">{STRINGS.courseContent.retry}</Text>
          </Pressable>
        </View>
      ) : null}

      <WebView
        key={webAttempt}
        ref={webRef}
        originWhitelist={["*"]}
        source={{ html: LOCAL_HTML }}
        injectedJavaScript={injected}
        onLoadEnd={() => {
          webRef.current?.postMessage(
            JSON.stringify({
              id: course.id,
              title: course.title,
              description: course.description,
              instructorName: course.instructorName,
            })
          );
        }}
        onMessage={(event) => {
          const raw = event.nativeEvent.data;
          if (typeof raw !== "string") return;
          try {
            const msg = JSON.parse(raw) as { type?: string };
            if (msg.type === "COMPLETE_LESSON") {
              void initializeCourse(course.id, totalLessons);
              void markNextLessonComplete(course.id, totalLessons);
            }
          } catch {
            // Ignore invalid payload from web.
          }
        }}
        onError={() => setWebError(STRINGS.courseContent.couldNotLoadPageContent)}
      />
    </Screen>
  );
}
