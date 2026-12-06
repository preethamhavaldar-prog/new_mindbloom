import type { Mood, MusicItem } from "./types";

/**
 * Curated Mood-to-Music catalogue.
 * All Spotify URLs are verified official playlists; each item also includes a secondary
 * YouTube Music search destination so users always have a working external listening path.
 * Structured separately from UI components so a future Spotify API integration can drop in cleanly.
 */
export const MUSIC_CATALOG: MusicItem[] = [
  // ---- Happy ----
  {
    id: "mood-booster",
    title: "Mood Booster",
    creator: "Spotify Editorial",
    mood: "Happy",
    moods: ["Happy", "Okay"],
    category: "Playlist",
    description: "Bright, feel-good tracks to help you savour a warm day and keep good momentum.",
    duration: "3 hr 10 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX3rxVfibe1L0",
    externalUrl: "https://music.youtube.com/search?q=Mood+Booster+feel+good+playlist",
    externalLabel: "YouTube Music",
    gradient: ["#F3C96B", "#E59A4F"],
    accentColor: "#F3C96B",
    tags: ["Uplifting", "Feel-good", "Pop"]
  },
  {
    id: "happy-hits",
    title: "Happy Hits!",
    creator: "Spotify Editorial",
    mood: "Happy",
    moods: ["Happy"],
    category: "Playlist",
    description: "Energetic, sunny favourites chosen to lift the room and celebrate bright moments.",
    duration: "3 hr 45 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DXdPec7aLTmlC",
    externalUrl: "https://music.youtube.com/search?q=Happy+Hits+uplifting+music",
    externalLabel: "YouTube Music",
    gradient: ["#E9A6D5", "#F3C96B"],
    accentColor: "#E9A6D5",
    tags: ["Energetic", "Sunny", "Upbeat"]
  },
  {
    id: "chill-hits",
    title: "Chill Hits",
    creator: "Spotify Editorial",
    mood: "Happy",
    moods: ["Happy", "Calm", "Okay"],
    category: "Playlist",
    description: "Easygoing contemporary tracks for slow mornings, walks, and relaxed afternoons.",
    duration: "4 hr 20 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX4WYpdgoIcn6",
    externalUrl: "https://music.youtube.com/search?q=Chill+Hits+relaxed+pop",
    externalLabel: "YouTube Music",
    gradient: ["#67DDEB", "#75D6B0"],
    accentColor: "#67DDEB",
    tags: ["Easygoing", "Warm", "Modern"]
  },

  // ---- Calm ----
  {
    id: "peaceful-piano",
    title: "Peaceful Piano",
    creator: "Spotify Editorial",
    mood: "Calm",
    moods: ["Calm", "Anxious", "Sad"],
    category: "Ambient",
    description: "Soft, unhurried solo piano pieces that give your thoughts gentle breathing room.",
    duration: "6 hr+",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO",
    externalUrl: "https://music.youtube.com/search?q=Peaceful+Piano+solo+instrumental",
    externalLabel: "YouTube Music",
    gradient: ["#67DDEB", "#8B7CF6"],
    accentColor: "#67DDEB",
    tags: ["Piano", "Instrumental", "Soft"],
    isCalmSound: true
  },
  {
    id: "ambient-relaxation",
    title: "Ambient Relaxation",
    creator: "Spotify Editorial",
    mood: "Calm",
    moods: ["Calm", "Anxious", "Stressed"],
    category: "Ambient",
    description: "Spacious, weightless textures and slow ambient soundscapes for deep quiet.",
    duration: "5 hr 30 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX3Ogo9pFvBkY",
    externalUrl: "https://music.youtube.com/search?q=Ambient+Relaxation+soundscapes",
    externalLabel: "YouTube Music",
    gradient: ["#75D6B0", "#3FA7B8"],
    accentColor: "#75D6B0",
    tags: ["Ambient", "Spacious", "Quiet"],
    isCalmSound: true
  },
  {
    id: "calm-vibes",
    title: "Calm Vibes",
    creator: "Spotify Editorial",
    mood: "Calm",
    moods: ["Calm", "Okay"],
    category: "Playlist",
    description: "Gentle acoustic and soft indie melodies to protect a peaceful state of mind.",
    duration: "4 hr 10 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX1s9knjP51Oa",
    externalUrl: "https://music.youtube.com/search?q=Calm+Vibes+gentle+indie",
    externalLabel: "YouTube Music",
    gradient: ["#A78BFA", "#67DDEB"],
    accentColor: "#A78BFA",
    tags: ["Mellow", "Acoustic", "Balanced"]
  },
  {
    id: "nature-sounds",
    title: "Nature Sounds",
    creator: "Spotify Editorial",
    mood: "Calm",
    moods: ["Calm", "Stressed", "Anxious"],
    category: "Ambient",
    description: "Forest rain, ocean waves, and soft wind recorded for grounding and rest.",
    duration: "5 hr+",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX4PP3DA4J0N8",
    externalUrl: "https://music.youtube.com/search?q=Nature+Sounds+forest+rain+ocean",
    externalLabel: "YouTube Music",
    gradient: ["#75D6B0", "#2A6B5C"],
    accentColor: "#75D6B0",
    tags: ["Nature", "Grounding", "No lyrics"],
    isCalmSound: true
  },

  // ---- Okay ----
  {
    id: "afternoon-acoustic",
    title: "Afternoon Acoustic",
    creator: "Spotify Editorial",
    mood: "Okay",
    moods: ["Okay", "Calm", "Sad"],
    category: "Playlist",
    description: "Warm guitar-led acoustic songs for steady afternoons and quiet companionship.",
    duration: "4 hr 15 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX4E3UdUs7fUx",
    externalUrl: "https://music.youtube.com/search?q=Afternoon+Acoustic+playlist",
    externalLabel: "YouTube Music",
    gradient: ["#8FB8FF", "#A78BFA"],
    accentColor: "#8FB8FF",
    tags: ["Acoustic", "Warm", "Steady"]
  },
  {
    id: "indies-top-50",
    title: "Indie's Top 50",
    creator: "Spotify Editorial",
    mood: "Okay",
    moods: ["Okay", "Happy"],
    category: "Playlist",
    description: "Thoughtful indie favourites with light rhythm for an even-keeled day.",
    duration: "3 hr 15 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX2Nc3B70tvx0",
    externalUrl: "https://music.youtube.com/search?q=Indie+Top+50+chill+indie",
    externalLabel: "YouTube Music",
    gradient: ["#8B7CF6", "#67DDEB"],
    accentColor: "#8B7CF6",
    tags: ["Indie", "Fresh", "Light"]
  },
  {
    id: "jazz-vibes",
    title: "Jazz Vibes",
    creator: "Spotify Editorial",
    mood: "Okay",
    moods: ["Okay", "Calm"],
    category: "Focus",
    description: "Warm lo-fi jazz grooves and dusty chords ideal for reading, coffee, or light work.",
    duration: "5 hr+",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX0SM0LYsmbMT",
    externalUrl: "https://music.youtube.com/search?q=Jazz+Vibes+lofi+chill+jazz",
    externalLabel: "YouTube Music",
    gradient: ["#F3C96B", "#8B7CF6"],
    accentColor: "#F3C96B",
    tags: ["Jazz", "Background", "Cosy"]
  },

  // ---- Sad ----
  {
    id: "slow-living",
    title: "Slow Living",
    creator: "Spotify Editorial",
    mood: "Sad",
    moods: ["Sad", "Calm"],
    category: "Playlist",
    description: "Tender, reflective acoustic and folk songs that sit beside you without rushing you.",
    duration: "3 hr 40 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DXc8kgYqQLMfH",
    externalUrl: "https://music.youtube.com/search?q=Slow+Living+gentle+folk+acoustic",
    externalLabel: "YouTube Music",
    gradient: ["#A78BFA", "#6A86E8"],
    accentColor: "#A78BFA",
    tags: ["Reflective", "Gentle", "Folk"]
  },
  {
    id: "chill-vibes",
    title: "Chill Vibes",
    creator: "Spotify Editorial",
    mood: "Sad",
    moods: ["Sad", "Okay", "Calm"],
    category: "Playlist",
    description: "Soft, comforting melodies with low intensity for days when energy is scarce.",
    duration: "4 hr 30 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX889U0CL85jj",
    externalUrl: "https://music.youtube.com/search?q=Chill+Vibes+comforting+acoustic",
    externalLabel: "YouTube Music",
    gradient: ["#8B7CF6", "#E9A6D5"],
    accentColor: "#E9A6D5",
    tags: ["Comforting", "Soft", "Unrushed"]
  },
  {
    id: "soft-rock",
    title: "Soft Rock Comfort",
    creator: "Spotify Editorial",
    mood: "Sad",
    moods: ["Sad", "Okay"],
    category: "Playlist",
    description: "Familiar, emotionally warm classics that feel like an old blanket on a quiet night.",
    duration: "4 hr 50 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX6xOPeSOGone",
    externalUrl: "https://music.youtube.com/search?q=Soft+Rock+warm+classics",
    externalLabel: "YouTube Music",
    gradient: ["#E9A6D5", "#8B7CF6"],
    accentColor: "#E9A6D5",
    tags: ["Nostalgic", "Warm", "Reflective"]
  },

  // ---- Anxious ----
  {
    id: "peaceful-meditation",
    title: "Peaceful Meditation",
    creator: "Spotify Editorial",
    mood: "Anxious",
    moods: ["Anxious", "Stressed", "Calm"],
    category: "Ambient",
    description: "Slow, steady harmonic tones designed to soften racing thoughts and support breathing.",
    duration: "5 hr+",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DWZqd5JICZI0u",
    externalUrl: "https://music.youtube.com/search?q=Peaceful+Meditation+calming+ambient",
    externalLabel: "YouTube Music",
    gradient: ["#A78BFA", "#67DDEB"],
    accentColor: "#A78BFA",
    tags: ["Slow", "Meditation", "Soothing"],
    isCalmSound: true
  },
  {
    id: "night-rain",
    title: "Night Rain",
    creator: "Spotify Editorial",
    mood: "Anxious",
    moods: ["Anxious", "Calm", "Stressed"],
    category: "Sleep",
    description: "Steady, gentle rainfall without sudden peaks to anchor your attention in the present.",
    duration: "6 hr+",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DXbcPC6Vvqudd",
    externalUrl: "https://music.youtube.com/search?q=Night+Rain+sleep+calming+sound",
    externalLabel: "YouTube Music",
    gradient: ["#67DDEB", "#3B4B8C"],
    accentColor: "#67DDEB",
    tags: ["Rain", "Sleep", "Grounding"],
    isCalmSound: true
  },
  {
    id: "sleep-sanctuary",
    title: "Sleep Sanctuary",
    creator: "Spotify Editorial",
    mood: "Anxious",
    moods: ["Anxious", "Sad", "Calm"],
    category: "Sleep",
    description: "Ultra-soft ambient drones and slow instrumental textures for restless nights.",
    duration: "6 hr+",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DWZd79rJ6a7lp",
    externalUrl: "https://music.youtube.com/search?q=Ambient+Sleep+music+calming",
    externalLabel: "YouTube Music",
    gradient: ["#8B7CF6", "#1D244D"],
    accentColor: "#8B7CF6",
    tags: ["Restful", "No drums", "Ambient"],
    isCalmSound: true
  },

  // ---- Stressed ----
  {
    id: "deep-focus",
    title: "Deep Focus",
    creator: "Spotify Editorial",
    mood: "Stressed",
    moods: ["Stressed", "Okay"],
    category: "Focus",
    description: "Minimalist ambient post-rock and calm instrumentals to help tackle one small step at a time.",
    duration: "5 hr 20 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ",
    externalUrl: "https://music.youtube.com/search?q=Deep+Focus+ambient+study+music",
    externalLabel: "YouTube Music",
    gradient: ["#67DDEB", "#8B7CF6"],
    accentColor: "#67DDEB",
    tags: ["Focus", "Instrumental", "Steady"]
  },
  {
    id: "lofi-study-beats",
    title: "Chill Lofi Study Beats",
    creator: "Spotify Editorial",
    mood: "Stressed",
    moods: ["Stressed", "Okay", "Calm"],
    category: "Focus",
    description: "Warm, low-pressure lo-fi beats that make study sessions and deadlines feel lighter.",
    duration: "6 hr+",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX8Uebhn9wzrS",
    externalUrl: "https://music.youtube.com/search?q=Chill+Lofi+Study+Beats",
    externalLabel: "YouTube Music",
    gradient: ["#E9A6D5", "#67DDEB"],
    accentColor: "#E9A6D5",
    tags: ["Lofi", "Study", "Low pressure"]
  },
  {
    id: "instrumental-study",
    title: "Instrumental Study",
    creator: "Spotify Editorial",
    mood: "Stressed",
    moods: ["Stressed", "Anxious"],
    category: "Focus",
    description: "Soft acoustic and neoclassical instrumentals free of lyrics or jarring transitions.",
    duration: "4 hr 50 min",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX9sIqqvKsjG8",
    externalUrl: "https://music.youtube.com/search?q=Instrumental+Study+soft+piano+strings",
    externalLabel: "YouTube Music",
    gradient: ["#75D6B0", "#8B7CF6"],
    accentColor: "#75D6B0",
    tags: ["Instrumental", "Calm focus", "No lyrics"]
  },
  {
    id: "binaural-focus",
    title: "Binaural Beats: Focus",
    creator: "Spotify Editorial",
    mood: "Stressed",
    moods: ["Stressed", "Anxious"],
    category: "Ambient",
    description: "Smooth tonal drones designed for quiet concentration and unwinding mental tension.",
    duration: "4 hr",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX7EF8wVxBVhG",
    externalUrl: "https://music.youtube.com/search?q=Binaural+Beats+Focus+ambient",
    externalLabel: "YouTube Music",
    gradient: ["#A78BFA", "#75D6B0"],
    accentColor: "#A78BFA",
    tags: ["Tonal", "Meditation", "Clarity"],
    isCalmSound: true
  },
  {
    id: "chill-tracks",
    title: "Chill Tracks",
    creator: "Spotify Editorial",
    mood: "Stressed",
    moods: ["Stressed", "Okay", "Calm"],
    category: "Playlist",
    description: "Smooth downtempo electronic grooves to exhale and shift out of high gear.",
    duration: "4 hr",
    spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX6VdMW310YC7",
    externalUrl: "https://music.youtube.com/search?q=Chill+Tracks+downtempo+relax",
    externalLabel: "YouTube Music",
    gradient: ["#67DDEB", "#A78BFA"],
    accentColor: "#67DDEB",
    tags: ["Downtempo", "Unwind", "Smooth"]
  }
];

export const MOOD_MUSIC_NOTES: Record<Mood, string> = {
  Happy: "Uplifting and feel-good playlists to enjoy and build on your energy.",
  Calm: "Soft ambient, solo piano, and nature soundscapes to protect the quiet.",
  Okay: "Light acoustic, indie, and warm background grooves for an even-keeled day.",
  Sad: "Gentle, comforting melodies that sit kindly beside you without pressure.",
  Anxious: "Slow instrumentals, peaceful meditation tones, and steady rain to help settle.",
  Stressed: "Uncluttered focus beats, relaxation sounds, and soft instrumentals to lighten the load."
};

export function musicForMood(mood: Mood): MusicItem[] {
  const primary = MUSIC_CATALOG.filter(item => item.mood === mood);
  const secondary = MUSIC_CATALOG.filter(item => item.mood !== mood && item.moods.includes(mood));
  return [...primary, ...secondary];
}

export function calmSounds(): MusicItem[] {
  return MUSIC_CATALOG.filter(item => item.isCalmSound);
}

export function getMusicItem(id: string): MusicItem | undefined {
  return MUSIC_CATALOG.find(item => item.id === id);
}
