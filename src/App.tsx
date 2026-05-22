import { useEffect, useMemo, useState } from 'react'
import './App.css'
import {
  createQuestion,
  type GameId,
  type Question,
  type RankingQuestion,
} from './generators'

type Screen = 'home' | 'stickers' | GameId

type Progress = {
  stars: number
  unlockedStickers: number
  muted: boolean
  levels: Record<GameId, number>
}

const STORAGE_KEY = 'maths-app-progress-v1'

const imagePath = (filename: string) => `${import.meta.env.BASE_URL}images/${filename}`

const assets = {
  backdrop: imagePath('home-backdrop.png'),
  guide: imagePath('home-guide.png'),
  celebrations: [
    imagePath('celebration-1.png'),
    imagePath('celebration-2.png'),
    imagePath('celebration-3.png'),
  ],
  stickers: [
    imagePath('sticker-1.png'),
    imagePath('sticker-2.png'),
    imagePath('sticker-3.png'),
    imagePath('sticker-4.png'),
    imagePath('sticker-5.png'),
    imagePath('sticker-6.png'),
    imagePath('sticker-7.png'),
    imagePath('sticker-8.png'),
    imagePath('sticker-9.png'),
    imagePath('sticker-10.png'),
    imagePath('sticker-11.png'),
    imagePath('sticker-12.png'),
  ],
}

const gameMeta: Record<
  GameId,
  {
    title: string
    titleZh: string
    detail: string
    accent: string
  }
> = {
  recognition: {
    title: 'Number Spotlight',
    titleZh: '數字聚光燈',
    detail: 'Find the spoken number on a number board.',
    accent: 'pink',
  },
  ranking: {
    title: 'Power Ranking',
    titleZh: '數字排位戰',
    detail: 'Sort four numbers from one to one hundred.',
    accent: 'mint',
  },
  arithmetic: {
    title: 'Magic Sum Battle',
    titleZh: '加減魔法戰',
    detail: 'Count glowing charms within ten.',
    accent: 'gold',
  },
}

const stickerNames = [
  'Stage Spark',
  'Honmoon Glow',
  'Hunter Beat',
  'Rainbow Shield',
  'Star Mic',
  'Encore Charm',
  'Neon Rune',
  'Idol Flash',
  'Power Note',
  'Moon Blade',
  'Beat Shield',
  'Final Glow',
]

const initialProgress: Progress = {
  stars: 0,
  unlockedStickers: 0,
  muted: false,
  levels: {
    recognition: 1,
    ranking: 1,
    arithmetic: 1,
  },
}

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5)
}

function loadProgress() {
  if (typeof window === 'undefined') return initialProgress

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return initialProgress

    const parsed = JSON.parse(saved) as Partial<Progress>
    return {
      ...initialProgress,
      ...parsed,
      levels: {
        ...initialProgress.levels,
        ...parsed.levels,
      },
    }
  } catch {
    return initialProgress
  }
}

function speakCantonese(text: string, muted: boolean) {
  if (muted || !('speechSynthesis' in window)) return

  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  const voices = window.speechSynthesis.getVoices()
  const cantoneseVoice = voices.find(
    (voice) =>
      voice.lang.toLowerCase().includes('zh-hk') ||
      voice.name.toLowerCase().includes('canton'),
  )
  const hongKongVoice = voices.find((voice) => voice.lang.toLowerCase().includes('zh'))

  utterance.lang = cantoneseVoice?.lang ?? hongKongVoice?.lang ?? 'zh-HK'
  utterance.voice = cantoneseVoice ?? hongKongVoice ?? null
  utterance.rate = 0.92
  window.speechSynthesis.speak(utterance)
}

function AssetImage({
  src,
  alt,
  className,
  fallback,
}: {
  src: string
  alt: string
  className?: string
  fallback: string
}) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div aria-label={alt} className={`asset-fallback ${className ?? ''}`}>
        <span>{fallback}</span>
      </div>
    )
  }

  return <img alt={alt} className={className} onError={() => setFailed(true)} src={src} />
}

function OrderPad({
  question,
  onAnswer,
}: {
  question: RankingQuestion
  onAnswer: (answer: string) => void
}) {
  const [order, setOrder] = useState<number[]>(question.values)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

  function moveValue(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return

    setOrder((current) => {
      const next = [...current]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, moved)
      return next
    })
  }

  function tapValue(index: number) {
    if (selectedIndex === null) {
      setSelectedIndex(index)
      return
    }

    moveValue(selectedIndex, index)
    setSelectedIndex(null)
  }

  return (
    <div className="order-pad">
      <div className="sortable-track" aria-live="polite">
        {order.map((value, index) => (
          <button
            aria-label={`Move number ${value}`}
            className={selectedIndex === index ? 'sort-card selected' : 'sort-card'}
            draggable
            key={value}
            onClick={() => tapValue(index)}
            onDragEnd={() => setDraggedIndex(null)}
            onDragOver={(event) => event.preventDefault()}
            onDragStart={() => setDraggedIndex(index)}
            onDrop={() => {
              if (draggedIndex !== null) {
                moveValue(draggedIndex, index)
              }
              setDraggedIndex(null)
              setSelectedIndex(null)
            }}
            type="button"
          >
            {value}
          </button>
        ))}
      </div>
      <div className="order-actions">
        <button
          onClick={() => {
            setOrder(question.values)
            setSelectedIndex(null)
          }}
          type="button"
        >
          清除 Clear
        </button>
        <button onClick={() => onAnswer(order.join('-'))} type="button">
          完成 Done
        </button>
      </div>
    </div>
  )
}

function NumberBoard({
  question,
  muted,
  onAnswer,
}: {
  question: Extract<Question, { game: 'recognition' }>
  muted: boolean
  onAnswer: (answer: number) => void
}) {
  const [showHint, setShowHint] = useState(false)

  return (
    <>
      <div className="number-board-actions">
        <button
          className="replay-question"
          onClick={() => speakCantonese(question.speech, muted)}
          type="button"
        >
          聽多次 Replay
        </button>
        <button className="hint-button" onClick={() => setShowHint(true)} type="button">
          {showHint ? `提示 Hint: ${question.target}` : '提示 Hint'}
        </button>
      </div>
      <div className="number-board">
        {question.options.map((option) => (
          <button key={option} onClick={() => onAnswer(option)} type="button">
            {option}
          </button>
        ))}
      </div>
    </>
  )
}

function TokenRow({
  count,
  crossed,
}: {
  count: number
  crossed?: boolean
}) {
  return (
    <div className="token-row" aria-label={`${count} magic charms`}>
      {Array.from({ length: count }, (_, index) => (
        <span className={crossed ? 'token crossed' : 'token'} key={index}>
          *
        </span>
      ))}
    </div>
  )
}

function ProgressRibbon({ progress }: { progress: Progress }) {
  return (
    <div className="progress-ribbon">
      <span>Stars 星星 {progress.stars}</span>
      <span>
        Stickers 貼紙 {progress.unlockedStickers}/{assets.stickers.length}
      </span>
    </div>
  )
}

function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  const [question, setQuestion] = useState<Question | null>(null)
  const [rounds, setRounds] = useState(0)
  const [feedback, setFeedback] = useState<'correct' | 'try-again' | null>(null)
  const [feedbackGame, setFeedbackGame] = useState<GameId | null>(null)
  const [celebration, setCelebration] = useState(assets.celebrations[0])
  const [selectedSticker, setSelectedSticker] = useState<number | null>(null)

  const currentGame = screen === 'home' || screen === 'stickers' ? null : screen

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  }, [progress])

  useEffect(() => {
    if (question) {
      speakCantonese(question.speech, progress.muted)
    }
  }, [progress.muted, question])

  const gameQuestion = currentGame && question?.game === currentGame ? question : null
  const title = useMemo(() => {
    if (!currentGame) return null
    return gameMeta[currentGame]
  }, [currentGame])

  function launchGame(game: GameId) {
    setRounds(0)
    setFeedback(null)
    setQuestion(createQuestion(game, progress.levels[game]))
    setScreen(game)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  function nextQuestion(game: GameId, nextLevel = progress.levels[game]) {
    setQuestion(createQuestion(game, nextLevel))
  }

  function checkAnswer(answer: number | string) {
    if (!gameQuestion || !currentGame) return

    if (answer === gameQuestion.answer) {
      const nextRounds = rounds + 1
      const levelUp = nextRounds % 3 === 0
      const nextLevel = levelUp
        ? Math.min(progress.levels[currentGame] + 1, 3)
        : progress.levels[currentGame]

      setRounds(nextRounds)
      setFeedback('correct')
      setFeedbackGame(currentGame)
      setCelebration(shuffle(assets.celebrations)[0])
      setProgress((current) => {
        const stars = current.stars + 1

        return {
          ...current,
          stars,
          unlockedStickers: Math.max(
            current.unlockedStickers,
            Math.min(assets.stickers.length, Math.floor(stars / 4)),
          ),
          levels: {
            ...current.levels,
            [currentGame]: nextLevel,
          },
        }
      })

      window.setTimeout(() => {
        setFeedback(null)
        nextQuestion(currentGame, nextLevel)
      }, 950)
      return
    }

    setFeedback('try-again')
    setFeedbackGame(currentGame)
    window.setTimeout(() => setFeedback(null), 850)
  }

  function toggleMute() {
    window.speechSynthesis?.cancel()
    setProgress((current) => ({
      ...current,
      muted: !current.muted,
    }))
  }

  function renderQuestion() {
    if (!gameQuestion) return null

    if (gameQuestion.game === 'recognition') {
      return (
        <NumberBoard
          key={gameQuestion.id}
          muted={progress.muted}
          onAnswer={checkAnswer}
          question={gameQuestion}
        />
      )
    }

    if (gameQuestion.game === 'ranking') {
      return <OrderPad key={gameQuestion.id} onAnswer={checkAnswer} question={gameQuestion} />
    }

    return (
      <>
        <div className="equation">
          <strong>{gameQuestion.first}</strong>
          <span>{gameQuestion.operator}</span>
          <strong>{gameQuestion.second}</strong>
          <span>=</span>
          <strong>?</strong>
        </div>
        <div className="counting-board">
          <TokenRow count={gameQuestion.tokens[0]} />
          <span className="operator-mark">{gameQuestion.operator}</span>
          <TokenRow count={gameQuestion.tokens[1]} crossed={gameQuestion.operator === '-'} />
        </div>
        <div className="answer-grid">
          {gameQuestion.options.map((option) => (
            <button key={option} onClick={() => checkAnswer(option)} type="button">
              {option}
            </button>
          ))}
        </div>
      </>
    )
  }

  return (
    <main className="app-shell">
      <div className="stage-glow" />
      <header className="topbar">
        <button className="brand" onClick={() => setScreen('home')} type="button">
          Maths App
          <span>數學舞台</span>
        </button>
        <div className="toolbar">
          <button
            aria-label={progress.muted ? 'Turn sound on' : 'Mute sound'}
            onClick={toggleMute}
            title={progress.muted ? 'Turn sound on' : 'Mute sound'}
            type="button"
          >
            {progress.muted ? 'Sound off' : 'Sound on'}
          </button>
          {question && currentGame ? (
            <button onClick={() => speakCantonese(question.speech, false)} type="button">
              Replay 重播
            </button>
          ) : null}
          <button onClick={() => setScreen('stickers')} type="button">
            Stickers 貼紙
          </button>
        </div>
      </header>

      <ProgressRibbon progress={progress} />

      {screen === 'home' ? (
        <section className="home-screen">
          <AssetImage
            alt="KPop Demon Hunters stage backdrop"
            className="backdrop"
            fallback="Magic stage"
            src={assets.backdrop}
          />
          <div className="home-copy">
            <p className="eyebrow">HUNTR/X maths fan practice</p>
            <h1>Pick a maths mission.</h1>
            <p>
              每次開局都會有新題目。Practice numbers, ranking, and glowing sums with
              fresh rounds every time.
            </p>
            <div className="game-grid">
              {(Object.keys(gameMeta) as GameId[]).map((game) => (
                <button
                  className={`game-card ${gameMeta[game].accent}`}
                  key={game}
                  onClick={() => launchGame(game)}
                  type="button"
                >
                  <span>{gameMeta[game].titleZh}</span>
                  <strong>{gameMeta[game].title}</strong>
                  <small>{gameMeta[game].detail}</small>
                  <em>Level {progress.levels[game]}</em>
                </button>
              ))}
            </div>
          </div>
          <AssetImage
            alt="KPop Demon Hunters guide art"
            className="guide-art"
            fallback="Guide image"
            src={assets.guide}
          />
        </section>
      ) : null}

      {screen === 'stickers' ? (
        <section className="collection-screen">
          <div>
            <p className="eyebrow">Reward collection</p>
            <h1>Sticker Gallery 貼紙冊</h1>
            <p>Win stars to unlock each stage charm.</p>
          </div>
          <div className="sticker-grid">
            {assets.stickers.map((sticker, index) => {
              const unlocked = index < progress.unlockedStickers

              return (
                <article className={unlocked ? 'sticker unlocked' : 'sticker locked'} key={sticker}>
                  <button
                    aria-label={unlocked ? `Open ${stickerNames[index]}` : `${stickerNames[index]} locked`}
                    className="sticker-preview"
                    disabled={!unlocked}
                    onClick={() => setSelectedSticker(index)}
                    type="button"
                  >
                    <AssetImage
                      alt={stickerNames[index]}
                      fallback={`${index + 1}`}
                      src={sticker}
                    />
                  </button>
                  <strong>{stickerNames[index]}</strong>
                  <span>{unlocked ? 'Unlocked 已解鎖' : `${(index + 1) * 4} stars`}</span>
                </article>
              )
            })}
          </div>
        </section>
      ) : null}

      {currentGame && title ? (
        <section className={`mission-screen ${title.accent}`}>
          <button className="back-button" onClick={() => setScreen('home')} type="button">
            Back 返回
          </button>
          <div className="mission-head">
            <p className="eyebrow">{title.titleZh}</p>
            <h1>{title.title}</h1>
            <span>
              Level {progress.levels[currentGame]} · Round {rounds + 1}
            </span>
          </div>
          <div
            className={
              gameQuestion?.game === 'recognition'
                ? 'question-panel board-panel'
                : 'question-panel'
            }
          >
            {gameQuestion ? (
              <>
                <div className="prompt">
                  <h2>{gameQuestion.promptZh}</h2>
                  <p>{gameQuestion.promptEn}</p>
                </div>
                {renderQuestion()}
              </>
            ) : null}
          </div>
        </section>
      ) : null}

      {feedback ? (
        <aside
          className={`feedback ${feedback} ${feedbackGame === 'ranking' ? 'ranking-feedback' : ''}`}
          aria-live="polite"
        >
          {feedbackGame === 'ranking' ? (
            <>
              <span
                aria-hidden="true"
                className={feedback === 'correct' ? 'answer-mark correct' : 'answer-mark wrong'}
              >
                {feedback === 'correct' ? '✓' : '✕'}
              </span>
              <strong>{feedback === 'correct' ? '答啱咗' : '再排一次'}</strong>
            </>
          ) : feedback === 'correct' ? (
            <>
              <AssetImage
                alt="Correct answer celebration"
                fallback="Star!"
                src={celebration}
              />
              <strong>答啱咗！Correct!</strong>
              <span>Magic charged +1 star</span>
            </>
          ) : (
            <>
              <strong>再試一次 Try again</strong>
              <span>Take another look at the numbers.</span>
            </>
          )}
        </aside>
      ) : null}

      {selectedSticker !== null ? (
        <aside className="sticker-lightbox" aria-modal="true" role="dialog">
          <button
            aria-label="Close sticker"
            className="lightbox-backdrop"
            onClick={() => setSelectedSticker(null)}
            type="button"
          />
          <div className="lightbox-card">
            <button
              aria-label="Close sticker"
              className="lightbox-close"
              onClick={() => setSelectedSticker(null)}
              type="button"
            >
              Close 關閉
            </button>
            <AssetImage
              alt={stickerNames[selectedSticker]}
              fallback={`${selectedSticker + 1}`}
              src={assets.stickers[selectedSticker]}
            />
            <strong>{stickerNames[selectedSticker]}</strong>
          </div>
        </aside>
      ) : null}
    </main>
  )
}

export default App
