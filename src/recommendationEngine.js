export const MEMORY_KEY = 'emotion-music-memory-v1'
export const EMOTION_CONFIDENCE_THRESHOLD = 0.55

export const activityOptions = [
  { value: 'working', label: 'Deep work' },
  { value: 'studying', label: 'Studying' },
  { value: 'relaxing', label: 'Relaxing' },
  { value: 'commuting', label: 'Commuting' },
  { value: 'exercising', label: 'Exercising' },
  { value: 'socializing', label: 'Socializing' },
  { value: 'winding-down', label: 'Winding down' },
]

export const languageOptions = [
  { value: 'any', label: 'Any language' },
  { value: 'english', label: 'English' },
  { value: 'hindi', label: 'Hindi' },
  { value: 'punjabi', label: 'Punjabi' },
  { value: 'tamil', label: 'Tamil' },
  { value: 'telugu', label: 'Telugu' },
]

export const genreCatalog = {
  'focus-electronic': {
    label: 'Focus Electronic',
    summary: 'Minimal beats and forward motion for sustained concentration.',
    playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DWZeKCadgRdKQ?utm_source=generator'],
    songs: [
      { title: 'Midnight City', artist: 'M83' },
      { title: 'A Moment Apart', artist: 'ODESZA' },
      { title: 'Innerbloom', artist: 'RUFUS DU SOL' },
    ],
  },
  lofi: {
    label: 'Lo-fi Chill',
    summary: 'Soft textures and gentle rhythm that stay out of your way.',
    playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator'],
    songs: [
      { title: 'Luv(sic) pt3', artist: 'Nujabes' },
      { title: 'Feather', artist: 'Nujabes' },
      { title: 'affection', artist: 'Jinsang' },
    ],
  },
  'mellow-acoustic': {
    label: 'Mellow Acoustic',
    summary: 'Warm, intimate songs that feel grounding instead of heavy.',
    playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX504r1DvyvxG?utm_source=generator'],
    songs: [
      { title: 'Bloom', artist: 'The Paper Kites' },
      { title: 'Anchor', artist: 'Novo Amor' },
      { title: 'Heartbeats', artist: 'José González' },
    ],
  },
  'indie-pop': {
    label: 'Indie Pop',
    summary: 'Bright melodic hooks with enough lift to feel alive.',
    playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX26DKvjp0s9M?utm_source=generator'],
    songs: [
      { title: 'Electric Feel', artist: 'MGMT' },
      { title: 'Tongue Tied', artist: 'Grouplove' },
      { title: 'Anna Sun', artist: 'Walk the Moon' },
    ],
  },
  'dance-pop': {
    label: 'Dance Pop',
    summary: 'Confident, kinetic tracks when energy needs to come up fast.',
    playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M?utm_source=generator'],
    songs: [
      { title: 'Levitating', artist: 'Dua Lipa' },
      { title: 'Don’t Start Now', artist: 'Dua Lipa' },
      { title: 'Blinding Lights', artist: 'The Weeknd' },
    ],
  },
  ambient: {
    label: 'Ambient Calm',
    summary: 'Low-friction soundscapes for recovery, quiet, or late hours.',
    playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX4PP3DA4J0N8?utm_source=generator'],
    songs: [
      { title: 'Weightless', artist: 'Marconi Union' },
      { title: 'An Ending (Ascent)', artist: 'Brian Eno' },
      { title: 'Near Light', artist: 'Ólafur Arnalds' },
    ],
  },
  'neo-soul': {
    label: 'Neo Soul',
    summary: 'Smooth, emotionally rich grooves that feel human and restorative.',
    playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX7gIoKXt0gmx?utm_source=generator'],
    songs: [
      { title: 'Best Part', artist: 'Daniel Caesar feat. H.E.R.' },
      { title: 'Get You', artist: 'Daniel Caesar feat. Kali Uchis' },
      { title: 'Japanese Denim', artist: 'Daniel Caesar' },
    ],
  },
  'cinematic-post-rock': {
    label: 'Cinematic Post-Rock',
    summary: 'Expansive instrumentals when feelings are intense but clarity matters.',
    playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX59NCqCqJtoH?utm_source=generator'],
    songs: [
      { title: 'Your Hand in Mine', artist: 'Explosions in the Sky' },
      { title: 'First Breath After Coma', artist: 'Explosions in the Sky' },
      { title: 'Hoppípolla', artist: 'Sigur Rós' },
    ],
  },
}

const emotionGenreWeights = {
  happy: { 'dance-pop': 3, 'indie-pop': 2, 'neo-soul': 1 },
  sad: { 'mellow-acoustic': 3, ambient: 2, 'neo-soul': 2 },
  neutral: { lofi: 2, 'focus-electronic': 2, 'indie-pop': 1 },
  surprised: { 'indie-pop': 2, 'dance-pop': 2, 'cinematic-post-rock': 1 },
  disgusted: { ambient: 2, lofi: 1, 'neo-soul': 1 },
  angry: { 'cinematic-post-rock': 3, 'focus-electronic': 2, ambient: 1 },
  fearful: { ambient: 3, lofi: 2, 'mellow-acoustic': 2 },
}

const activityGenreWeights = {
  working: { 'focus-electronic': 3, lofi: 2, ambient: 1 },
  studying: { lofi: 3, ambient: 2, 'focus-electronic': 2 },
  relaxing: { 'neo-soul': 2, 'mellow-acoustic': 2, ambient: 2 },
  commuting: { 'indie-pop': 2, 'dance-pop': 2, 'neo-soul': 1 },
  exercising: { 'dance-pop': 3, 'focus-electronic': 2, 'indie-pop': 1 },
  socializing: { 'indie-pop': 3, 'dance-pop': 2, 'neo-soul': 1 },
  'winding-down': { ambient: 3, 'mellow-acoustic': 2, lofi: 1 },
}

const timeGenreWeights = {
  morning: { 'indie-pop': 2, 'focus-electronic': 2, 'mellow-acoustic': 1 },
  afternoon: { 'focus-electronic': 2, lofi: 2, 'neo-soul': 1 },
  evening: { 'neo-soul': 2, 'indie-pop': 2, 'dance-pop': 1 },
  night: { ambient: 3, lofi: 2, 'mellow-acoustic': 2 },
}

const weatherGenreWeights = {
  clear: { 'indie-pop': 2, 'dance-pop': 2, 'focus-electronic': 1 },
  cloudy: { lofi: 2, 'neo-soul': 2, 'mellow-acoustic': 1 },
  rain: { ambient: 3, 'mellow-acoustic': 2, 'neo-soul': 2 },
  storm: { 'cinematic-post-rock': 3, ambient: 2, lofi: 1 },
  snow: { ambient: 2, 'mellow-acoustic': 2, lofi: 2 },
}

const languageRecommendationMap = {
  english: {
    'focus-electronic': {
      playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DWZeKCadgRdKQ?utm_source=generator'],
      songs: [
        { title: 'Midnight City', artist: 'M83' },
        { title: 'A Moment Apart', artist: 'ODESZA' },
        { title: 'Innerbloom', artist: 'RUFUS DU SOL' },
      ],
    },
    lofi: {
      playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator'],
      songs: [
        { title: 'Luv(sic) pt3', artist: 'Nujabes' },
        { title: 'Feather', artist: 'Nujabes' },
        { title: 'affection', artist: 'Jinsang' },
      ],
    },
  },
  hindi: {
    'mellow-acoustic': {
      playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX5q67ZpWyRrZ?utm_source=generator'],
      songs: [
        { title: 'Raabta', artist: 'Arijit Singh' },
        { title: 'Phir Le Aya Dil', artist: 'Arijit Singh' },
        { title: 'Agar Tum Saath Ho', artist: 'Alka Yagnik, Arijit Singh' },
      ],
    },
    'dance-pop': {
      playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX0XUfTFmNBRM?utm_source=generator'],
      songs: [
        { title: 'Nashe Si Chadh Gayi', artist: 'Arijit Singh' },
        { title: 'Ghungroo', artist: 'Arijit Singh, Shilpa Rao' },
        { title: 'Besharam Rang', artist: 'Shilpa Rao' },
      ],
    },
    'neo-soul': {
      playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DWXtlo6ENS92N?utm_source=generator'],
      songs: [
        { title: 'Kho Gaye Hum Kahan', artist: 'Jasleen Royal, Prateek Kuhad' },
        { title: 'Kasoor', artist: 'Prateek Kuhad' },
        { title: 'Sage', artist: 'Ritviz' },
      ],
    },
  },
  punjabi: {
    'dance-pop': {
      playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX5cZuAHLNjGz?utm_source=generator'],
      songs: [
        { title: 'Excuses', artist: 'AP Dhillon, Gurinder Gill' },
        { title: 'Insane', artist: 'AP Dhillon, Gurinder Gill' },
        { title: 'Born to Shine', artist: 'Diljit Dosanjh' },
      ],
    },
    'indie-pop': {
      playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DWTqYqGLu7kTX?utm_source=generator'],
      songs: [
        { title: 'Lover', artist: 'Diljit Dosanjh' },
        { title: 'Do You Know', artist: 'Diljit Dosanjh' },
        { title: 'Obsessed', artist: 'Riar Saab, Abhijay Sharma' },
      ],
    },
  },
  tamil: {
    'dance-pop': {
      playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX4Im4BTgk0XU?utm_source=generator'],
      songs: [
        { title: 'Arabic Kuthu', artist: 'Anirudh Ravichander, Jonita Gandhi' },
        { title: 'Vaathi Coming', artist: 'Anirudh Ravichander, Gana Balachandar' },
        { title: 'Tum Tum', artist: 'Thaman S, Sri Vardhini' },
      ],
    },
    'mellow-acoustic': {
      playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX1s9knjP51Oa?utm_source=generator'],
      songs: [
        { title: 'Munbe Vaa', artist: 'Naresh Iyer, Shreya Ghoshal' },
        { title: 'Nenjukkul Peidhidum', artist: 'Hariharan, Devan' },
        { title: 'Maruvaarthai', artist: 'Sid Sriram' },
      ],
    },
  },
  telugu: {
    'dance-pop': {
      playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX6X8tW4zchDQ?utm_source=generator'],
      songs: [
        { title: 'Butta Bomma', artist: 'Armaan Malik' },
        { title: 'Oo Antava', artist: 'Indravathi Chauhan' },
        { title: 'Ramuloo Ramulaa', artist: 'Anurag Kulkarni, Mangli' },
      ],
    },
    'mellow-acoustic': {
      playlists: ['https://open.spotify.com/embed/playlist/37i9dQZF1DX8s9fEWyM4i6?utm_source=generator'],
      songs: [
        { title: 'Samajavaragamana', artist: 'Sid Sriram' },
        { title: 'Inkem Inkem Inkem Kaavaale', artist: 'Sid Sriram' },
        { title: 'Priyathama Priyathama', artist: 'Chinmayi' },
      ],
    },
  },
}

export function createEmptyMemory() {
  return { likedGenres: {}, dislikedGenres: {}, favoriteActivities: {}, lastRecommendations: [] }
}

export function loadMemory() {
  try {
    const raw = window.localStorage.getItem(MEMORY_KEY)
    if (!raw) return createEmptyMemory()
    return { ...createEmptyMemory(), ...JSON.parse(raw) }
  } catch {
    return createEmptyMemory()
  }
}

export function saveMemory(memory) {
  window.localStorage.setItem(MEMORY_KEY, JSON.stringify(memory))
}

export function formatLabel(value) {
  if (!value) return 'Unknown'
  return value.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')
}

export function getDominantExpression(expressions = {}) {
  return Object.entries(expressions).reduce((best, current) => (current[1] > best[1] ? current : best), ['neutral', -Infinity])
}

export function getTimeBucket(hour) {
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 17) return 'afternoon'
  if (hour >= 17 && hour < 22) return 'evening'
  return 'night'
}

export function getWeatherBucket(code) {
  if (code === null || code === undefined) return 'unknown'
  if ([0, 1].includes(code)) return 'clear'
  if ([2, 3, 45, 48].includes(code)) return 'cloudy'
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rain'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow'
  if ([95, 96, 99].includes(code)) return 'storm'
  return 'cloudy'
}

export function describeWeather(bucket) {
  return {
    clear: 'Clear and open',
    cloudy: 'Cloudy and muted',
    rain: 'Rainy and reflective',
    snow: 'Cold and hushed',
    storm: 'Stormy and intense',
    unknown: 'Unavailable',
  }[bucket]
}

function applyLanguageVariant(genreKey, language) {
  const base = genreCatalog[genreKey]
  const variant = languageRecommendationMap[language]?.[genreKey]

  if (!variant) {
    return {
      ...base,
      recommendationLanguage: language === 'any' ? 'Mixed' : 'Default',
    }
  }

  return {
    ...base,
    playlists: variant.playlists,
    songs: variant.songs,
    recommendationLanguage: formatLabel(language),
    label: `${base.label} (${formatLabel(language)})`,
  }
}

function mergeWeights(scoreMap, weights, multiplier, reasons, reasonText) {
  Object.entries(weights || {}).forEach(([genre, value]) => {
    scoreMap[genre] = (scoreMap[genre] || 0) + value * multiplier
    if (!reasons[genre]) reasons[genre] = []
    reasons[genre].push(reasonText)
  })
}

export function buildRecommendation({ emotion, emotionConfidence, activity, timeBucket, weatherBucket, memory, language = 'any' }) {
  const scores = {}
  const reasons = {}
  const explanation = []
  const emotionReliable = emotion && emotionConfidence >= EMOTION_CONFIDENCE_THRESHOLD

  if (emotionReliable) {
    mergeWeights(scores, emotionGenreWeights[emotion], 1 + emotionConfidence, reasons, `Your facial expression reads as ${emotion} with ${Math.round(emotionConfidence * 100)}% confidence.`)
    explanation.push('Emotion was clear, so it received strong weight.')
  } else {
    explanation.push('Emotion looked unclear, so the engine leaned more on context and memory.')
  }

  mergeWeights(scores, activityGenreWeights[activity], emotionReliable ? 1.15 : 1.6, reasons, `Your current activity is ${formatLabel(activity)}.`)
  mergeWeights(scores, timeGenreWeights[timeBucket], 1.2, reasons, `It is currently ${timeBucket}, which changes energy and pacing.`)

  if (weatherBucket !== 'unknown') {
    mergeWeights(scores, weatherGenreWeights[weatherBucket], 1.15, reasons, `The weather feels ${describeWeather(weatherBucket).toLowerCase()}.`)
  } else {
    explanation.push('Weather was unavailable, so recommendations ignored that signal.')
  }

  if (language !== 'any') {
    explanation.push(`Language preference was set to ${formatLabel(language)}, so matching playlists were prioritized.`)
  }

  Object.keys(genreCatalog).forEach((genre) => {
    const liked = memory.likedGenres[genre] || 0
    const disliked = memory.dislikedGenres[genre] || 0
    const activityAffinity = memory.favoriteActivities[activity]?.[genre] || 0
    scores[genre] = (scores[genre] || 0) + liked * 1.1 + activityAffinity * 0.7 - disliked * 1.5

    if (liked > 0) {
      if (!reasons[genre]) reasons[genre] = []
      reasons[genre].push(`You have positively responded to ${genreCatalog[genre].label} before.`)
    }

    if (activityAffinity > 0) {
      if (!reasons[genre]) reasons[genre] = []
      reasons[genre].push(`Your saved memory shows you tend to like this sound during ${formatLabel(activity)}.`)
    }
  })

  const rankedGenres = Object.keys(genreCatalog)
    .map((genre) => ({ genre, score: scores[genre] || 0, reasons: reasons[genre] || [] }))
    .sort((a, b) => b.score - a.score)

  const primaryGenre = rankedGenres[0]?.genre || 'lofi'
  const backupGenres = rankedGenres.slice(1, 3).map((entry) => entry.genre)

  return {
    primaryGenre,
    backupGenres,
    primary: applyLanguageVariant(primaryGenre, language),
    backups: backupGenres.map((genre) => applyLanguageVariant(genre, language)),
    why: [...(reasons[primaryGenre] || []).slice(0, 3), ...explanation.slice(0, 2)],
    rankedGenres,
  }
}
