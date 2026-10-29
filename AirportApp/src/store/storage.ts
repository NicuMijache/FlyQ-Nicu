import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

// O singură bază locală pentru toate datele aplicației; „Șterge datele locale” o golește.
export const appStorage = createAsyncStorage('airport-app');

export const zustandStorage = createJSONStorage(() => appStorage);
