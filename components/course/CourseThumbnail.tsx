import { Ionicons } from "@expo/vector-icons";
import { memo, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Image, Text, View } from "react-native";

import { STRINGS } from "../../constants/strings";
import { colors } from "../../constants/theme";
import type { Course } from "../../store/courses/CoursesContext";
import { getCourseVisual } from "../../utils/courseVisual";

type Props = {
  course: Course;
  height: number;
  /** If true, show short “No image” text in placeholder (e.g. details screen). */
  showPlaceholderLabel?: boolean;
};

function CourseThumbnailInner({ course, height, showPlaceholderLabel }: Props) {
  const visual = useMemo(() => getCourseVisual(course), [course]);
  const uri = course.thumbnail;
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFailed(false);
    setLoading(!!uri);
  }, [uri]);

  if (!uri || failed) {
    return (
      <View
        className="w-full items-center justify-center"
        style={{ height, backgroundColor: visual.heroBg }}
      >
        <Ionicons
          name={visual.icons[0]?.name ?? "image-outline"}
          size={showPlaceholderLabel ? 40 : 56}
          color={visual.icons[0]?.color ?? colors.brand600}
        />
        {showPlaceholderLabel ? (
          <Text className="mt-2 font-semibold text-brand-700">{STRINGS.courseDetails.noImage}</Text>
        ) : null}
      </View>
    );
  }

  return (
    <View className="w-full overflow-hidden bg-brand-100" style={{ height }}>
      {loading ? (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ActivityIndicator color={colors.brand600} />
        </View>
      ) : null}
      <Image
        source={{ uri }}
        accessibilityRole="image"
        accessibilityLabel={course.title}
        style={{ width: "100%", height }}
        resizeMode="cover"
        onLoadEnd={() => setLoading(false)}
        onError={() => {
          setLoading(false);
          setFailed(true);
        }}
      />
    </View>
  );
}

export const CourseThumbnail = memo(CourseThumbnailInner);
