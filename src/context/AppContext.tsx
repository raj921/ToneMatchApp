import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Foundation, Outfit } from '../data/mockData';
import { Season, Undertone } from '../algorithm/colorSeason';

export type ScreenName = 'home' | 'scanning' | 'results' | 'profile';

export interface SkinProfile {
  undertone: Undertone | null;
  skinTone: string | null;
  skinType: string | null;
  concerns: string[];
  season: Season | null;
}

export interface ScanHistoryItem {
  date: string;
  season: Season;
  skinTone: string;
}

export interface SavedLook {
  id: string;
  imageUri: string;
  date: string;
  name: string;
}

export interface AppState {
  currentScreen: ScreenName;
  uploadedImageUri: string | null;
  uploadedImageBase64: string | null;
  skinProfile: SkinProfile;
  foundationMatches: Foundation[];
  tryOnImage: string | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;
  isDemo: boolean;
  scanHistory: ScanHistoryItem[];
  savedLooks: SavedLook[];
}

type AppAction =
  | { type: 'SET_SCREEN'; screen: ScreenName }
  | { type: 'SET_IMAGE'; uri: string; base64: string }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'SET_SKIN_PROFILE'; profile: Partial<SkinProfile> }
  | { type: 'SET_FOUNDATIONS'; foundations: Foundation[] }
  | { type: 'SET_TRY_ON_IMAGE'; image: string | null }
  | { type: 'SET_TOKEN'; token: string | null }
  | { type: 'SET_DEMO'; isDemo: boolean }
  | { type: 'ADD_SCAN_HISTORY'; item: ScanHistoryItem }
  | { type: 'ADD_SAVED_LOOK'; look: SavedLook }
  | { type: 'RESET' };

const initialState: AppState = {
  currentScreen: 'home',
  uploadedImageUri: null,
  uploadedImageBase64: null,
  skinProfile: {
    undertone: null,
    skinTone: null,
    skinType: null,
    concerns: [],
    season: null,
  },
  foundationMatches: [],
  tryOnImage: null,
  accessToken: null,
  isLoading: false,
  error: null,
  isDemo: false,
  scanHistory: [],
  savedLooks: [],
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, currentScreen: action.screen };
    case 'SET_IMAGE':
      return {
        ...state,
        uploadedImageUri: action.uri,
        uploadedImageBase64: action.base64,
        error: null,
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.loading };
    case 'SET_ERROR':
      return { ...state, error: action.error, isLoading: false };
    case 'SET_SKIN_PROFILE':
      return {
        ...state,
        skinProfile: { ...state.skinProfile, ...action.profile },
      };
    case 'SET_FOUNDATIONS':
      return { ...state, foundationMatches: action.foundations };
    case 'SET_TRY_ON_IMAGE':
      return { ...state, tryOnImage: action.image };
    case 'SET_TOKEN':
      return { ...state, accessToken: action.token };
    case 'SET_DEMO':
      return { ...state, isDemo: action.isDemo };
    case 'ADD_SCAN_HISTORY':
      return {
        ...state,
        scanHistory: [action.item, ...state.scanHistory].slice(0, 10),
      };
    case 'ADD_SAVED_LOOK':
      return {
        ...state,
        savedLooks: [action.look, ...state.savedLooks].slice(0, 20),
      };
    case 'RESET':
      return {
        ...initialState,
        isDemo: state.isDemo,
        scanHistory: state.scanHistory,
        savedLooks: state.savedLooks,
      };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
