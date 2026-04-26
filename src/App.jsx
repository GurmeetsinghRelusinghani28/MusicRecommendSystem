import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import {
  EMOTION_CONFIDENCE_THRESHOLD,
  activityOptions,
  buildRecommendation,
  describeWeather,
  formatLabel,
  genreCatalog,
  getDominantExpression,
  getTimeBucket,
  getWeatherBucket,
  languageOptions,
  loadMemory,
  saveMemory,
} from './recommendationEngine'

const MODEL_URL = '/models'
const EXPRESSION_SMOOTHING_WINDOW = 6
const ONE_SHOT_CAPTURE_COUNT = 4

function RecommendationCard({ title, item, onFeedback }) {
  return (
    <article className="recommendation-card">
      <div className="recommendation-copy">
        <p className="micro-label">{title}</p>
        <h3>{item.label}</h3>
        <p>{item.summary}</p>
        <div className="song-list">
          {item.songs.map((song) => (
            <div key={`${song.title}-${song.artist}`} className="song-chip">
              <strong>{song.title}</strong>
              <span>{song.artist}</span>
            </div>
          ))}
        </div>
        <div className="feedback-row">
          <button type="button" className="ghost-button small-button" onClick={() => onFeedback(item, 'like')}>
            Save as liked
          </button>
          <button type="button" className="ghost-button small-button muted-button" onClick={() => onFeedback(item, 'dislike')}>
            Not my vibe
          </button>
        </div>
      </div>

      <div className="embed-shell">
        <iframe
          title={`${item.label} playlist`}
          src={item.playlists[0]}
          width="100%"
          height="352"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      </div>
    </article>
  )
}

function App() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const expressionHistoryRef = useRef([])

  const [cameraOn, setCameraOn] = useState(false)
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [loadingModels, setLoadingModels] = useState(false)
  const [isDetecting, setIsDetecting] = useState(false)
  const [facingMode, setFacingMode] = useState('user')
  const [statusMessage, setStatusMessage] = useState('Start the camera, then layer in context for a smarter recommendation.')
  const [errorMessage, setErrorMessage] = useState('')
  const [emotion, setEmotion] = useState('')
  const [emotionConfidence, setEmotionConfidence] = useState(0)
  const [stableEmotion, setStableEmotion] = useState('')
  const [stableConfidence, setStableConfidence] = useState(0)
  const [ageGender, setAgeGender] = useState('')
  const [showBox, setShowBox] = useState(true)
  const [showLandmarks, setShowLandmarks] = useState(true)
  const [showExpression, setShowExpression] = useState(true)
  const [showAgeGender, setShowAgeGender] = useState(true)
  const [activity, setActivity] = useState('working')
  const [language, setLanguage] = useState('any')
  const [weather, setWeather] = useState({ bucket: 'unknown', temperature: null, label: 'Unavailable' })
  const [location, setLocation] = useState('Not shared')
  const [fetchingEnvironment, setFetchingEnvironment] = useState(false)
  const [memory, setMemory] = useState(() => loadMemory())
  const [detectionMode, setDetectionMode] = useState('High-accuracy')

  const now = new Date()
  const timeBucket = getTimeBucket(now.getHours())
  const formattedTime = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

  const recommendation = useMemo(
    () =>
      buildRecommendation({
        emotion: stableEmotion || emotion,
        emotionConfidence: stableConfidence || emotionConfidence,
        activity,
        language,
        timeBucket,
        weatherBucket: weather.bucket,
        memory,
      }),
    [stableEmotion, stableConfidence, emotion, emotionConfidence, activity, language, timeBucket, weather.bucket, memory],
  )

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop())
    }
  }, [])

  useEffect(() => {
    saveMemory(memory)
  }, [memory])

  async function ensureModelsLoaded() {
    if (modelsLoaded || loadingModels) return
    if (!window.faceapi) throw new Error('face-api.js failed to load.')

    setLoadingModels(true)
    setStatusMessage('Loading face recognition models...')
    try {
      await Promise.all([
        window.faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        window.faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        window.faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        window.faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL),
      ])
      setModelsLoaded(true)
      setDetectionMode('High-accuracy SSD + smoothing')
      setStatusMessage('Higher-accuracy models loaded. Emotion will now be stabilized across multiple frames.')
    } finally {
      setLoadingModels(false)
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
  }

  function clearCanvas() {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
  }

  function stopDetectionLoop() {
    setIsDetecting(false)
    expressionHistoryRef.current = []
    clearCanvas()
  }

  function getSmoothedEmotion(expressions) {
    expressionHistoryRef.current = [...expressionHistoryRef.current, expressions].slice(-EXPRESSION_SMOOTHING_WINDOW)

    const totals = {}
    expressionHistoryRef.current.forEach((snapshot) => {
      Object.entries(snapshot).forEach(([key, value]) => {
        totals[key] = (totals[key] || 0) + value
      })
    })

    const averaged = Object.fromEntries(
      Object.entries(totals).map(([key, value]) => [key, value / expressionHistoryRef.current.length]),
    )

    return getDominantExpression(averaged)
  }

  function syncCanvasSize() {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return null

    const width = video.videoWidth || video.clientWidth
    const height = video.videoHeight || video.clientHeight
    if (!width || !height) return null

    canvas.width = width
    canvas.height = height
    canvas.style.width = `${video.clientWidth}px`
    canvas.style.height = `${video.clientHeight}px`
    return { width, height }
  }

  async function startCamera(nextFacingMode = facingMode) {
    try {
      setErrorMessage('')
      setStatusMessage('Requesting camera access...')
      stopDetectionLoop()
      stopCamera()

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: nextFacingMode } },
        audio: false,
      })

      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      setCameraOn(true)
      setStatusMessage('Camera is live. Emotion is now one signal among several.')
    } catch {
      setCameraOn(false)
      setErrorMessage('Camera access failed. Check browser permissions and try again.')
      setStatusMessage('Camera is unavailable right now.')
    }
  }

  async function handleCameraToggle() {
    if (cameraOn) {
      stopDetectionLoop()
      stopCamera()
      setCameraOn(false)
      setEmotion('')
      setEmotionConfidence(0)
      setStableEmotion('')
      setStableConfidence(0)
      setAgeGender('')
      setStatusMessage('Camera stopped.')
      return
    }
    await startCamera()
  }

  async function handleFlipCamera() {
    const nextFacingMode = facingMode === 'user' ? 'environment' : 'user'
    setFacingMode(nextFacingMode)
    await startCamera(nextFacingMode)
  }

  async function runDetectionSample() {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || !window.faceapi) return null

    const displaySize = syncCanvasSize()
    if (!displaySize) return null

    const detection = await window.faceapi
      .detectSingleFace(video, new window.faceapi.SsdMobilenetv1Options({ minConfidence: 0.45 }))
      .withFaceLandmarks()
      .withFaceExpressions()
      .withAgeAndGender()

    const context = canvas.getContext('2d')
    context.clearRect(0, 0, canvas.width, canvas.height)

    if (!detection) {
      return null
    }

    const [dominantEmotion, confidence] = getDominantExpression(detection.expressions)
    const [smoothedEmotion, smoothedConfidence] = getSmoothedEmotion(detection.expressions)
    const resized = window.faceapi.resizeResults(detection, displaySize)

    if (showBox) window.faceapi.draw.drawDetections(canvas, resized)
    if (showLandmarks) window.faceapi.draw.drawFaceLandmarks(canvas, resized)
    if (showExpression) window.faceapi.draw.drawFaceExpressions(canvas, resized)

    if (showAgeGender) {
      const label = `${window.faceapi.round(detection.age, 0)} yrs | ${detection.gender} ${window.faceapi.round(detection.genderProbability)}`
      new window.faceapi.draw.DrawTextField([label], resized.detection.box.bottomRight).draw(canvas)
      setAgeGender(label)
    } else {
      setAgeGender('')
    }

    setEmotion(dominantEmotion)
    setEmotionConfidence(confidence)
    setStableEmotion(smoothedEmotion)
    setStableConfidence(smoothedConfidence)
    return { dominantEmotion, confidence, smoothedEmotion, smoothedConfidence }
  }

  async function handleStartDetection() {
    if (!cameraOn) {
      setErrorMessage('Start the camera before detection.')
      return
    }

    try {
      setErrorMessage('')
      await ensureModelsLoaded()
      stopDetectionLoop()
      setIsDetecting(true)
      setStatusMessage('Scanning your face for a stable emotion...')

      const samples = []
      for (let index = 0; index < ONE_SHOT_CAPTURE_COUNT; index += 1) {
        const sample = await runDetectionSample()
        if (sample) {
          samples.push(sample)
        }

        if (index < ONE_SHOT_CAPTURE_COUNT - 1) {
          await new Promise((resolve) => window.setTimeout(resolve, 250))
        }
      }

      if (!samples.length) {
        setEmotion('')
        setEmotionConfidence(0)
        setStableEmotion('')
        setStableConfidence(0)
        setAgeGender('')
        setIsDetecting(false)
        setStatusMessage('No face was detected clearly enough. Adjust lighting or face the camera, then try Detect Again.')
        return
      }

      const bestSample = samples.reduce((best, current) =>
        current.smoothedConfidence > best.smoothedConfidence ? current : best,
      )

      setEmotion(bestSample.dominantEmotion)
      setEmotionConfidence(bestSample.confidence)
      setStableEmotion(bestSample.smoothedEmotion)
      setStableConfidence(bestSample.smoothedConfidence)
      setIsDetecting(false)
      setStatusMessage(
        bestSample.smoothedConfidence >= EMOTION_CONFIDENCE_THRESHOLD
          ? `Emotion locked: ${formatLabel(bestSample.smoothedEmotion)}. Recommendations are updated for this scan.`
          : 'Emotion was only partly clear, so recommendations also leaned on context and saved memory.',
      )
    } catch (error) {
      setIsDetecting(false)
      setErrorMessage(error.message || 'Detection failed to start.')
    }
  }

  function handleDetectAgain() {
    expressionHistoryRef.current = []
    setEmotion('')
    setEmotionConfidence(0)
    setStableEmotion('')
    setStableConfidence(0)
    setAgeGender('')
    clearCanvas()
    setStatusMessage('Ready to scan again. Keep your face centered and tap Start Detection.')
  }

  async function handleUseEnvironment() {
    if (!navigator.geolocation) {
      setErrorMessage('Geolocation is not supported in this browser.')
      return
    }

    setFetchingEnvironment(true)
    setErrorMessage('')
    setStatusMessage('Fetching local weather and location context...')

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 12000 })
      })

      const { latitude, longitude } = position.coords

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`,
      )
      const weatherData = await weatherResponse.json()
      const weatherBucket = getWeatherBucket(weatherData?.current?.weather_code)
      const temperature = weatherData?.current?.temperature_2m ?? null

      let placeLabel = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`
      try {
        const locationResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${latitude}&longitude=${longitude}&language=en`,
        )
        const locationData = await locationResponse.json()
        const place = locationData?.results?.[0]
        if (place) placeLabel = [place.name, place.admin1, place.country].filter(Boolean).join(', ')
      } catch {
        placeLabel = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`
      }

      setWeather({
        bucket: weatherBucket,
        temperature,
        label: `${describeWeather(weatherBucket)}${temperature !== null ? `, ${Math.round(temperature)} C` : ''}`,
      })
      setLocation(placeLabel)
      setStatusMessage('Environment added. Recommendations are now more context-aware.')
    } catch {
      setErrorMessage('Could not fetch weather or location. You can still use mood, time, and activity.')
      setStatusMessage('Environment lookup failed. Other signals are still active.')
    } finally {
      setFetchingEnvironment(false)
    }
  }

  function handleFeedback(item, sentiment) {
    const genre = Object.keys(genreCatalog).find((key) => genreCatalog[key].label === item.label)
    if (!genre) return

    setMemory((current) => {
      const next = structuredClone(current)
      if (sentiment === 'like') {
        next.likedGenres[genre] = (next.likedGenres[genre] || 0) + 1
        next.favoriteActivities[activity] = next.favoriteActivities[activity] || {}
        next.favoriteActivities[activity][genre] = (next.favoriteActivities[activity][genre] || 0) + 1
      } else {
        next.dislikedGenres[genre] = (next.dislikedGenres[genre] || 0) + 1
      }

      next.lastRecommendations = [
        { genre, activity, emotion, weather: weather.bucket, sentiment, savedAt: new Date().toISOString() },
        ...next.lastRecommendations,
      ].slice(0, 8)
      return next
    })

    setStatusMessage(
      sentiment === 'like'
        ? `Saved ${item.label} as a preference. Future recommendations will lean toward it.`
        : `Saved that ${item.label} was not a fit. The app will adapt away from it.`,
    )
  }

  const memoryHighlights = Object.entries(memory.likedGenres)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([genre]) => genreCatalog[genre]?.label)
    .filter(Boolean)

  return (
    <div className="app-shell">
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />

      <main className="app">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Adaptive Music Intelligence</p>
            <h1>Recommendations that read the room, not just the face.</h1>
            <p className="hero-text">
              This version blends emotional state, current activity, time of day, live environment, and remembered preferences to choose music with an explicit reason behind every suggestion.
            </p>
          </div>

          <div className="hero-status">
            <div className="status-card">
              <span className="status-label">Emotion signal</span>
              <strong>
                {stableEmotion
                  ? `${formatLabel(stableEmotion)} (${Math.round(stableConfidence * 100)}%)`
                  : emotion
                    ? `${formatLabel(emotion)} (${Math.round(emotionConfidence * 100)}%)`
                    : 'No face locked yet'}
              </strong>
            </div>
            <div className="status-card">
              <span className="status-label">Current context</span>
              <strong>{`${formatLabel(activity)} | ${formatLabel(language)} | ${formatLabel(timeBucket)}`}</strong>
            </div>
            <div className="status-card">
              <span className="status-label">Memory profile</span>
              <strong>{memoryHighlights.length ? memoryHighlights.join(', ') : 'No saved taste memory yet'}</strong>
            </div>
            <div className="status-card">
              <span className="status-label">Detection mode</span>
              <strong>{detectionMode}</strong>
            </div>
          </div>
        </section>

        <section className="workspace">
          <aside className="panel controls-panel">
            <div className="panel-header">
              <h2>Signals</h2>
              <p>{statusMessage}</p>
            </div>

            <div className="button-grid">
              <button className="primary-button" onClick={handleCameraToggle}>{cameraOn ? 'Stop Camera' : 'Start Camera'}</button>
              <button className="secondary-button" onClick={ensureModelsLoaded} disabled={loadingModels || modelsLoaded}>
                {modelsLoaded ? 'Models Ready' : loadingModels ? 'Loading Models...' : 'Load Models'}
              </button>
              <button className="secondary-button" onClick={handleStartDetection} disabled={!cameraOn || loadingModels}>
                {isDetecting ? 'Detecting...' : 'Start Detection'}
              </button>
              <button className="ghost-button" onClick={handleDetectAgain} disabled={!cameraOn || isDetecting}>Detect Again</button>
            </div>

            <button className="link-button" onClick={handleFlipCamera} disabled={!cameraOn}>Switch Camera</button>

            <div className="field-group">
              <label htmlFor="activity">Current activity</label>
              <select id="activity" value={activity} onChange={(event) => setActivity(event.target.value)}>
                {activityOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="language">Music language</label>
              <select id="language" value={language} onChange={(event) => setLanguage(event.target.value)}>
                {languageOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>

            <div className="environment-card">
              <div>
                <span className="micro-label">Time of day</span>
                <strong>{`${formatLabel(timeBucket)} | ${formattedTime}`}</strong>
              </div>
              <div>
                <span className="micro-label">Weather</span>
                <strong>{weather.label}</strong>
              </div>
              <div>
                <span className="micro-label">Location</span>
                <strong>{location}</strong>
              </div>
              <button className="ghost-button small-button" onClick={handleUseEnvironment} disabled={fetchingEnvironment}>
                {fetchingEnvironment ? 'Fetching Environment...' : 'Use My Environment'}
              </button>
            </div>

            <div className="toggle-group">
              <label><input type="checkbox" checked={showBox} onChange={(event) => setShowBox(event.target.checked)} />Bounding box</label>
              <label><input type="checkbox" checked={showLandmarks} onChange={(event) => setShowLandmarks(event.target.checked)} />Landmarks</label>
              <label><input type="checkbox" checked={showExpression} onChange={(event) => setShowExpression(event.target.checked)} />Expressions</label>
              <label><input type="checkbox" checked={showAgeGender} onChange={(event) => setShowAgeGender(event.target.checked)} />Age and gender</label>
            </div>

            {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}
          </aside>

          <section className="panel viewer-panel">
            <div className="camera-frame">
              <video ref={videoRef} autoPlay muted playsInline />
              <canvas ref={canvasRef} />
              {!cameraOn ? (
                <div className="camera-placeholder">
                  <span>Camera offline</span>
                  <p>Turn on the camera to let emotion become one of the recommendation signals.</p>
                </div>
              ) : null}
            </div>

            <div className="insight-strip">
              <div><span className="insight-label">Detected mood</span><strong>{stableEmotion ? formatLabel(stableEmotion) : emotion ? `${formatLabel(emotion)} (raw)` : 'Context-led recommendation mode'}</strong></div>
              <div><span className="insight-label">Age and gender</span><strong>{ageGender || 'Optional visual metadata only'}</strong></div>
              <div><span className="insight-label">Primary genre</span><strong>{recommendation.primary.label}</strong></div>
              <div><span className="insight-label">Music language</span><strong>{recommendation.primary.recommendationLanguage || 'Mixed'}</strong></div>
              <div><span className="insight-label">Fallback path</span><strong>{recommendation.backups.map((item) => item.label).join(' | ') || 'Balanced default'}</strong></div>
            </div>
          </section>
        </section>

        <section className="reasoning-layout">
          <article className="panel reasoning-panel">
            <div className="panel-header">
              <h2>Why This Recommendation</h2>
              <p>Each suggestion is traceable back to emotion, activity, time, environment, and saved preference memory.</p>
            </div>

            <div className="reason-list">
              {recommendation.why.map((reason) => (
                <div key={reason} className="reason-chip">{reason}</div>
              ))}
            </div>

            <div className="score-grid">
              {recommendation.rankedGenres.slice(0, 4).map((entry) => (
                <div key={entry.genre} className="score-card">
                  <span className="micro-label">{genreCatalog[entry.genre].label}</span>
                  <strong>{entry.score.toFixed(1)}</strong>
                </div>
              ))}
            </div>
          </article>

          <article className="panel memory-panel">
            <div className="panel-header">
              <h2>Preference Memory</h2>
              <p>The app stores your feedback locally and reuses it in later recommendations.</p>
            </div>

            <div className="memory-stack">
              <div className="memory-block">
                <span className="micro-label">Top liked genres</span>
                <strong>{memoryHighlights.length ? memoryHighlights.join(', ') : 'Nothing saved yet'}</strong>
              </div>
              <div className="memory-block">
                <span className="micro-label">Recent feedback</span>
                <strong>
                  {memory.lastRecommendations.length
                    ? memory.lastRecommendations.slice(0, 3).map((item) => `${genreCatalog[item.genre]?.label} (${item.sentiment})`).join(' | ')
                    : 'No feedback stored yet'}
                </strong>
              </div>
            </div>
          </article>
        </section>

        <section className="playlist-section">
          <div className="panel-header">
            <h2>Personalized Recommendations</h2>
            <p>Recommendations stay personalized by adapting to your saved feedback. If emotion is unclear, the engine automatically leans harder on your activity, time, and environment.</p>
          </div>

          <div className="recommendation-grid">
            <RecommendationCard title="Best Match" item={recommendation.primary} onFeedback={handleFeedback} />
            {recommendation.backups.map((item, index) => (
              <RecommendationCard key={item.label} title={`Backup ${index + 1}`} item={item} onFeedback={handleFeedback} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
