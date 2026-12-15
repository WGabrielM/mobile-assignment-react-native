import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OfflineBanner } from './offline-banner';

/**
 * Scrollable form container that keeps the focused input above the keyboard:
 * - iOS: the scroll view adjusts its own insets (`automaticallyAdjustKeyboardInsets`);
 * - Android (edge-to-edge): a `KeyboardAvoidingView` whose offset is the container's
 *   position on screen, so it stays correct under any header height.
 */
export function FormScreen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const containerRef = useRef<ComponentRef<typeof View>>(null);
  const [offsetTop, setOffsetTop] = useState(0);

  return (
    <>
      <OfflineBanner />
      <View
        ref={containerRef}
        className="flex-1"
        onLayout={() => {
          containerRef.current?.measureInWindow((_x, y) => {
            setOffsetTop(y);
          });
        }}
      >
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'android' ? 'padding' : undefined}
          keyboardVerticalOffset={offsetTop}
        >
          <ScrollView
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            contentContainerStyle={{
              gap: 20,
              paddingHorizontal: 20,
              paddingTop: 20,
              paddingBottom: insets.bottom + 24,
            }}
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </>
  );
}
