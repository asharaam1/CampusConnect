import React from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from "react-native";

interface AppInputProps extends TextInputProps {
  placeholder: string;
  secureTextEntry?: boolean;
  error?: string;
  leftIcon?: React.ReactNode;
  style?: ViewStyle;
}

export default function AppInput({
  placeholder,
  secureTextEntry = false,
  error,
  leftIcon,
  style,
  ...props
}: AppInputProps) {
  return (
    <View style={[styles.wrapper, style]}>
      <View style={[styles.inputContainer, error && styles.inputErrorBorder]}>
        {leftIcon ? <View style={styles.iconContainer}>{leftIcon}</View> : null}
        <TextInput
          style={[styles.input, leftIcon ? styles.inputWithIcon : undefined]}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          secureTextEntry={secureTextEntry}
          {...props}
        />
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    color: "#111827",
    fontSize: 16,
  },
  inputWithIcon: {
    marginLeft: 8,
  },
  inputErrorBorder: {
    borderColor: "#EF4444",
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    marginTop: 6,
    color: "#EF4444",
    fontSize: 13,
  },
});
