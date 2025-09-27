export interface ThemeMode {
  name: 'light' | 'dark';
  icon: string;
}

export interface ColorTheme {
  id: string;
  primary: string;
  secondary?: string;
  displayName: string;
}
