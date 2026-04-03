import { Tabs } from "expo-router";
import { View } from "react-native";

import { OfflineBanner } from "../../components/OfflineBanner";
import { STRINGS } from "../../constants/strings";
import { colors, sizes } from "../../constants/theme";

export default function TabsLayout() {
  return (
    <View className="flex-1 bg-brand-50">
      <OfflineBanner />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.brand600,
          tabBarInactiveTintColor: colors.neutral500,
          tabBarStyle: {
            backgroundColor: colors.white,
            borderTopColor: colors.borderLight,
            paddingTop: sizes.tabBarPaddingTop,
            height: sizes.tabBarHeight,
          },
          tabBarLabelStyle: { fontSize: sizes.tabBarLabelFontSize, fontWeight: sizes.tabBarLabelFontWeight },
        }}
      >
        <Tabs.Screen name="catalog" options={{ title: STRINGS.tabs.catalog }} />
        <Tabs.Screen name="bookmarks" options={{ title: STRINGS.tabs.bookmarks }} />
        <Tabs.Screen name="profile" options={{ title: STRINGS.tabs.profile }} />
      </Tabs>
    </View>
  );
}
