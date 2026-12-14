import { Text } from 'react-native';

export function FieldLabel({ label, required = false }: { label: string; required?: boolean }) {
  return (
    <Text className="text-sm font-medium text-neutral-700">
      {label}
      {required && <Text className="text-danger-600"> *</Text>}
    </Text>
  );
}

/** Validation message under a custom (non-text) field. */
export function FieldError({ message }: { message?: string | undefined }) {
  if (!message) return null;
  return (
    <Text accessibilityLiveRegion="polite" className="text-sm text-danger-600">
      {message}
    </Text>
  );
}
