import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Redirect, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import colors from "@/constants/colors";
import { AdminProvider } from "@/contexts/AdminContext";
import { AppProvider } from "@/contexts/AppContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AvailabilityProvider } from "@/contexts/AvailabilityContext";
import { OnboardingProvider } from "@/contexts/OnboardingContext";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();
const C = colors.light;

function AuthGate() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.background }}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/welcome" />;
  }

  return null;
}

function RootLayoutNav() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.background }}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="coach/[id]"
        options={{
          headerShown: true,
          title: "",
          headerTransparent: true,
          headerTintColor: "#fff",
        }}
      />
      <Stack.Screen
        name="book/[id]"
        options={{
          headerShown: true,
          title: "Book Session",
          headerBackTitle: "Back",
        }}
      />
      <Stack.Screen
        name="coach-onboarding/index"
        options={{
          headerShown: false,
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="admin/index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="admin/coaches"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="admin/review/[id]"
        options={{
          headerShown: true,
          title: "Review Application",
          headerBackTitle: "Queue",
        }}
      />
      <Stack.Screen
        name="admin/finance"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="admin/operations"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="admin/coach/[id]"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="admin/users/index"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="admin/users/[id]"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="admin/support/index"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="admin/support/[id]"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="support/new"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="edit-profile"
        options={{
          headerShown: true,
          title: "Edit Profile",
          headerBackTitle: "Profile",
        }}
      />
      <Stack.Screen
        name="coach-availability/index"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <AuthProvider>
              <AppProvider>
                <AvailabilityProvider>
                  <OnboardingProvider>
                    <AdminProvider>
                      <RootLayoutNav />
                    </AdminProvider>
                  </OnboardingProvider>
                </AvailabilityProvider>
              </AppProvider>
            </AuthProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
