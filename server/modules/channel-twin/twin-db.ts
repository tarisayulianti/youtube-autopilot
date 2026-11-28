import { getDB, saveDB } from '../../db.js';
import { 
  ChannelTwinProfile, 
  CreatorPreferences, 
  ChannelTwinPrediction, 
  TwinScore,
  ChannelTwinDB
} from './channel-twin-types.js';

export function getChannelTwinDB(): ChannelTwinDB {
  const db = getDB() as any;
  
  if (!db.channel_twin_profiles) {
    db.channel_twin_profiles = [];
  }
  if (!db.channel_twin_preferences) {
    db.channel_twin_preferences = [];
  }
  if (!db.channel_twin_predictions) {
    db.channel_twin_predictions = [];
  }
  if (!db.channel_twin_scores) {
    db.channel_twin_scores = [];
  }
  
  return {
    channel_twin_profiles: db.channel_twin_profiles,
    channel_twin_preferences: db.channel_twin_preferences,
    channel_twin_predictions: db.channel_twin_predictions,
    channel_twin_scores: db.channel_twin_scores
  };
}

export function saveChannelTwinDB(data: Partial<ChannelTwinDB>): void {
  const db = getDB() as any;
  
  if (data.channel_twin_profiles) db.channel_twin_profiles = data.channel_twin_profiles;
  if (data.channel_twin_preferences) db.channel_twin_preferences = data.channel_twin_preferences;
  if (data.channel_twin_predictions) db.channel_twin_predictions = data.channel_twin_predictions;
  if (data.channel_twin_scores) db.channel_twin_scores = data.channel_twin_scores;
  
  saveDB(db);
}

// Data Helpers
export function getTwinProfiles(): ChannelTwinProfile[] {
  return getChannelTwinDB().channel_twin_profiles;
}

export function saveTwinProfiles(profiles: ChannelTwinProfile[]): void {
  const db = getChannelTwinDB();
  db.channel_twin_profiles = profiles;
  saveChannelTwinDB(db);
}

export function getTwinPreferences(): CreatorPreferences[] {
  return getChannelTwinDB().channel_twin_preferences;
}

export function saveTwinPreferences(prefs: CreatorPreferences[]): void {
  const db = getChannelTwinDB();
  db.channel_twin_preferences = prefs;
  saveChannelTwinDB(db);
}

export function getTwinPredictions(): ChannelTwinPrediction[] {
  return getChannelTwinDB().channel_twin_predictions;
}

export function saveTwinPredictions(predictions: ChannelTwinPrediction[]): void {
  const db = getChannelTwinDB();
  db.channel_twin_predictions = predictions;
  saveChannelTwinDB(db);
}

export function getTwinScores(): TwinScore[] {
  return getChannelTwinDB().channel_twin_scores;
}

export function saveTwinScores(scores: TwinScore[]): void {
  const db = getChannelTwinDB();
  db.channel_twin_scores = scores;
  saveChannelTwinDB(db);
}
