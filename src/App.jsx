import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { AnimatePresence, motion, useAnimation } from 'framer-motion'
import './App.css'

const stalls = [
  {
    id: 1,
    name: '吳家鼎邊銼',
    subtitle: '漏斗港口的福州印記',
    ipImage: '/鼎邊銼.png',
    foodImage: '/鼎邊錯.png',
    unlocked: false,
    secret:
      '「你看我這口大鍋,這就是『鐤』。我得先把在來米磨成白細的米漿,趁鍋子燒紅,沿著邊緣均勻淋下一圈 。這動作叫『趖』,米漿遇熱煙燙熟成薄片,吃起來才會有那種又Q又滑的勁道 。」',
    story:
      '「這手藝是祖先從福州帶過來的 。當初基隆港像個漏斗,把我們這些福州移民吸進來 。以前碼頭工人多,大家要吃飽才有力氣搬貨,所以我們把原本家鄉的米食,做得更紮實、湯頭更鮮,成了這座港口的集體記憶 。」',
  },
  {
    id: 2,
    name: '豆簽羹',
    subtitle: '泉州安溪的家鄉眷戀',
    ipImage: '/豆簽羹 (1).png',
    foodImage: '/豆簽羹.png',
    ipImageClassName:
      'translate-y-[6%] object-[50%_56%] origin-[center_58%]',
    unlocked: false,
    secret:
      '「這豆簽是用米豆磨成粉做的,切成細細的長條,吃起來有種淡淡的豆香 。我會把它丟進滾燙的羹湯裡,再加上基隆出產的鮮蚵跟蝦仁,勾一點薄芡,讓麵條吸滿海味的精華。」',
    story:
      '「這碗麵是我們泉州安溪移民的根 。當初祖先過黑水溝來基隆,沒什麼錢,就用便宜的米豆磨成粉、切成絲,這就是窮人家的營養品。現在全台灣快沒人做了,但我守在這裡,就是想讓大家知道這碗看似簡單的豆簽,藏著我們泉州人在基隆扎根幾十年的骨氣。」',
  },
  {
    id: 3,
    name: '魚丸伯仔',
    subtitle: '愛二路上的魚漿傳奇',
    ipImage: '/魚丸湯.png',
    foodImage: '/魚丸伯.png',
    unlocked: false,
    secret:
      '「招牌『豆干包』最費工。要先把油豆腐切開,塞進調味過的黑豬肉餡,再用新鮮魚漿細細封口煮熟 。這封口的動作要快、要準,魚漿才不會散掉。」',
    story:
      '「這是在愛二路傳承幾十年的手藝 。魚漿工藝是基隆的飲食核心,因為以前港口勞動量大,大家需要高飽足感的食物 。我們把肉、豆腐、魚漿合在一起,這就是最道地的港口創意,現在成了我們店傳承幾十年的招牌故事 。」',
  },
  {
    id: 4,
    name: '營養三明治',
    subtitle: '戰後美援的創意轉譯',
    ipImage: '/三明治.png',
    foodImage: '/營養三明治.JPG',
    unlocked: false,
    secret:
      '「這麵包得用高溫油炸到外酥內軟,呈現金黃色。裡面夾進滷蛋、火腿、小黃瓜,最重要的靈魂是那層濃郁的美乃滋 。這吃起來要甜中帶鹹,口感才豐富 。」',
    story:
      '「這三明治其實是基隆人對西方文化的『創意轉化』 。戰後物資流動,我們基隆人發揮創意,把西方的三明治結合在地口味,做成這種可以快速外帶的型態,最後就變成了這種在地化的獨特風味 。」',
  },
  {
    id: 5,
    name: '吉古拉',
    subtitle: '日式竹輪的在地化身',
    ipImage: '/基古拉.png',
    foodImage: '/吉古拉.JPG',
    unlocked: false,
    secret:
      '「你看我這攤位,夏天熱得要死,我還是要堅持用炭火慢慢烘。為什麼?因為機器做的沒靈魂。我們把新鮮魚漿塗在鋼管上,轉啊轉的,讓炭火的香味慢慢吃進去 。機器做的只有形,炭火做的才有魂。」',
    story:
      '「『你叫它竹輪?那是日本人的叫法啦,在基隆,我們只認『吉古拉』(Chikuwa)這個名字 。 一聽就知道是日本時代留下來的發音 。以前日本人把竹輪工藝帶進基隆港,因為我們這漁獲真的太豐富了,魚漿加工自然發展得很快 。後來基隆人把它接過來,做成全台灣最出名的味道 。這不只是小吃,這是我們基隆人的骨氣——不管環境再怎麼濕冷、再怎麼辛苦,我們也要守住這道火,把這份帶有炭香的家鄉味傳下去」',
  },
]

const TOTAL = stalls.length

const UNLOCKED_STORAGE_KEY = 'keelung-nfc-unlocked-stalls'

function readStoredUnlockedIds() {
  if (typeof window === 'undefined') return new Set()
  try {
    const raw = localStorage.getItem(UNLOCKED_STORAGE_KEY)
    if (!raw) return new Set()
    const arr = JSON.parse(raw)
    if (!Array.isArray(arr)) return new Set()
    const validIds = new Set(stalls.map((s) => s.id))
    return new Set(
      arr
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && validIds.has(n)),
    )
  } catch {
    return new Set()
  }
}

function saveUnlockedIds(ids) {
  try {
    const sorted = [...ids].sort((a, b) => a - b)
    localStorage.setItem(UNLOCKED_STORAGE_KEY, JSON.stringify(sorted))
  } catch {
    /* ignore quota */
  }
}

function assetSrc(path) {
  return encodeURI(path)
}

/** 多點步行路線：魚丸伯 → 吳家鼎邊趖 → 豆簽羹 → 營養三明治 → 吉古拉（Google Maps） */
const GOOGLE_MAPS_ROUTE_URL =
  'https://www.google.com/maps/dir/Fish+Ball+Uncle,+No.+56%E6%84%9B%E4%BA%8C%E8%B7%AF%E4%BB%81%E6%84%9B%E5%8D%80,+%E5%9F%BA%E9%9A%86%E5%B8%82+Taiwan/Bainian+Wujiading+Biansuo,+No.+27-3%E8%99%9F%E4%BB%81%E4%B8%89%E8%B7%AF%E4%BB%81%E6%84%9B%E5%8D%80,+%E5%9F%BA%E9%9A%86%E5%B8%82+Taiwan/%E5%8F%B0%E7%81%A3%E5%9F%BA%E9%9A%86%E5%B8%82%E4%BB%81%E6%84%9B%E5%8D%80%E4%BB%81%E4%B8%89%E8%B7%AF56%E8%99%9F,+%E8%B1%86%E7%B0%BD%E7%BE%B9+-+%E5%9F%BA%E9%9A%86%E5%BB%9F%E5%8F%A326%E8%99%9F/%E5%8F%B0%E6%B9%BE%E5%9F%BA%E9%9A%86%E5%B8%82%E4%BB%81%E6%84%9B%E5%8D%80%E4%BB%81%E4%B8%89%E8%B7%AF,+%E5%A4%A9%E7%9B%9B%E8%88%96%E5%9F%BA%E9%9A%86%E5%BB%9F%E5%8F%A3%E7%87%9F%E9%A4%8A%E4%B8%89%E6%98%8E%E6%B2%BB(58%E8%99%9F%E6%94%A4%E4%BD%8D)/%E5%8F%B0%E7%81%A3%E5%9F%BA%E9%9A%86%E5%B8%82%E4%B8%AD%E6%AD%A3%E5%8D%80%E6%AD%A3%E6%BF%B1%E8%B7%AF27%E8%99%9F,+%E5%87%83%E5%A4%A7%E7%9A%84%E5%90%89%E5%8F%A4%E6%8B%89/data=!4m32!4m31!1m5!1m1!19sChIJGa_SiRVOXTQRYJaxBgaVnN0!2m2!1d121.7423517!2d25.129167!1m5!1m1!19sChIJq04iGj5OXTQRbm_FxPRTG0c!2m2!1d121.7431129!2d25.1283279!1m5!1m1!19sChIJg_8WPT5OXTQRgfw1Gg9RTCw!2m2!1d121.7431276!2d25.1285189!1m5!1m1!19sChIJjf5uQD5OXTQRHqmTlqYaj8c!2m2!1d121.7432712!2d25.128277699999998!1m5!1m1!19sChIJW9QwwwNPXTQRaGj7nZQErlk!2m2!1d121.7699799!2d25.152210099999998!3e2'

const MAP_VIEW_H = 56.25
const MAP_POINTS = [
  { label: 'A', stallId: 1, x: 10, y: 40 },
  { label: 'B', stallId: 2, x: 28, y: 24 },
  { label: 'C', stallId: 3, x: 48, y: 34 },
  { label: 'D', stallId: 4, x: 68, y: 20 },
  { label: 'E', stallId: 5, x: 88, y: 44 },
]

function pathDFromPoints(pts) {
  if (pts.length === 0) return ''
  const [first, ...rest] = pts
  return `M ${first.x} ${first.y} ${rest.map((p) => `L ${p.x} ${p.y}`).join(' ')}`
}

const listVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.09, delayChildren: 0.06 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
}

const AR_PHASE = {
  IDLE: 'idle',
  STREAMING: 'streaming',
  FLASH: 'flash',
  REVEAL: 'reveal',
  STORY: 'story',
}

function playShutterSound() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    const ctx = new AC()
    const t0 = ctx.currentTime
    const master = ctx.createGain()
    master.gain.setValueAtTime(0.22, t0)
    master.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14)
    master.connect(ctx.destination)

    const osc = ctx.createOscillator()
    osc.type = 'square'
    osc.frequency.setValueAtTime(1400, t0)
    osc.frequency.exponentialRampToValueAtTime(60, t0 + 0.09)
    osc.connect(master)
    osc.start(t0)
    osc.stop(t0 + 0.1)

    const dur = Math.floor(ctx.sampleRate * 0.05)
    const buf = ctx.createBuffer(1, dur, ctx.sampleRate)
    const ch = buf.getChannelData(0)
    for (let i = 0; i < dur; i += 1) ch[i] = (Math.random() * 2 - 1) * 0.45
    const noise = ctx.createBufferSource()
    noise.buffer = buf
    noise.connect(master)
    noise.start(t0)
    noise.stop(t0 + 0.05)
  } catch {
    /* ignore */
  }
}

function stopMediaStream(stream) {
  stream?.getTracks().forEach((tr) => tr.stop())
}

function MapPinButton({ point, onSelect, unlocked }) {
  return (
    <motion.button
      type="button"
      className="map-pin-btn absolute z-10 flex -translate-x-1/2 -translate-y-full flex-col items-center"
      style={{
        left: `${point.x}%`,
        top: `${(point.y / MAP_VIEW_H) * 100}%`,
      }}
      onClick={() => onSelect(point.stallId)}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      aria-label={`地圖點 ${point.label}，對應攤位${unlocked ? '（已解鎖）' : '（未解鎖）'}`}
    >
      <span
        className={`map-pin-face ${unlocked ? 'map-pin-face--lantern' : 'map-pin-face--dim'}`}
      >
        <span className={`map-pin-icon ${unlocked ? 'map-pin-icon--lantern' : ''}`}>
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 21s7-4.5 7-11a7 7 0 10-14 0c0 6.5 7 11 7 11z"
            />
            <circle cx="12" cy="10" r="2" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <span className={`map-pin-label ${unlocked ? 'map-pin-label--lantern' : ''}`}>
          {point.label}
        </span>
      </span>
    </motion.button>
  )
}

function StallMapArea({ complete, onPinSelect, unlockedIds }) {
  const pathD = pathDFromPoints(MAP_POINTS)
  return (
    <section className="space-y-4" aria-label="路線與地圖">
      <h2 className="section-heading text-center text-lg sm:text-xl">
        路線規劃 & 數位地圖
      </h2>
      <div
        className={`map-panel-exhibition relative aspect-video w-full overflow-hidden rounded-xl p-3 sm:p-4 ${complete ? 'map-panel-exhibition--complete' : ''}`}
      >
        <div className="relative h-full min-h-[180px] w-full sm:min-h-0">
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox={`0 0 100 ${MAP_VIEW_H}`}
            preserveAspectRatio="xMidYMid meet"
            aria-hidden
          >
            {complete && (
              <path
                d={pathD}
                fill="none"
                stroke="rgba(45, 212, 191, 0.35)"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="3 3"
                style={{ filter: 'drop-shadow(0 0 6px rgba(45,212,191,0.5))' }}
              />
            )}
            <path
              d={pathD}
              fill="none"
              strokeWidth="0.85"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="3 3"
              className={complete ? 'stroke-cyan-400' : 'stroke-slate-500/70'}
              style={
                complete
                  ? { filter: 'drop-shadow(0 0 8px #22d3ee)' }
                  : undefined
              }
            />
          </svg>
          {MAP_POINTS.map((p) => (
            <MapPinButton
              key={p.label}
              point={p}
              onSelect={onPinSelect}
              unlocked={unlockedIds.has(p.stallId)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function ProgressBar({ collected, total }) {
  const pct = total > 0 ? (collected / total) * 100 : 0
  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between text-sm text-slate-300">
        <span className="font-medium tracking-wide">文化探索進度</span>
        <span className="tabular-nums text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]">
          {collected}/{total}
        </span>
      </div>
      <div
        className="h-3 w-full overflow-hidden rounded-full border border-cyan-500/35 bg-slate-950/70 shadow-[inset_0_2px_8px_rgba(0,0,0,0.4)]"
        role="progressbar"
        aria-valuenow={collected}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={`文化探索進度 ${collected} 共 ${total}`}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-cyan-600 via-teal-400 to-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.55),0_0_8px_rgba(45,212,191,0.4)]"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        />
      </div>
    </div>
  )
}

function StallCard({ stall, onOpen, highlighted }) {
  const { name, subtitle, ipImage, unlocked, ipImageClassName } = stall
  const isHi = highlighted && unlocked
  const shakeControls = useAnimation()
  const [showLockHint, setShowLockHint] = useState(false)

  useEffect(() => {
    if (!showLockHint) return undefined
    const id = window.setTimeout(() => setShowLockHint(false), 3800)
    return () => window.clearTimeout(id)
  }, [showLockHint])

  const handleCardClick = () => {
    if (unlocked) {
      onOpen(stall)
      return
    }
    shakeControls.start({
      x: [0, -7, 7, -5, 5, -3, 3, 0],
      transition: { duration: 0.42, ease: 'easeInOut' },
    })
    setShowLockHint(true)
  }

  return (
    <motion.article
      id={`stall-card-${stall.id}`}
      variants={cardVariants}
      className={`card-exhibition flex flex-col overflow-hidden rounded-xl ${
        unlocked
          ? `card-exhibition--unlocked ${isHi ? 'card-exhibition--highlight' : ''}`
          : 'card-exhibition--locked'
      }`}
      whileHover={unlocked ? { scale: 1.02 } : undefined}
      whileTap={unlocked ? { scale: 0.98 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
    >
      <motion.div animate={shakeControls} className="flex w-full flex-col" initial={false}>
        <button
          type="button"
          onClick={handleCardClick}
          className={`relative block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-blue-950 ${
            unlocked
              ? 'focus-visible:ring-red-400/90'
              : 'cursor-pointer focus-visible:ring-slate-500'
          }`}
          aria-label={
            unlocked
              ? `開啟 ${name} 時空之眼互動`
              : `${name} 未解鎖，點擊顯示提示`
          }
        >
          <div className="relative h-56 w-full min-h-0 overflow-hidden bg-slate-950/50 sm:h-64">
            <img
              src={assetSrc(ipImage)}
              alt=""
              className={`stall-card-thumb block h-full w-full origin-center scale-[1.28] object-contain object-center ${ipImageClassName ?? ''} ${unlocked ? 'stall-card-thumb--color' : 'stall-card-thumb--locked'}`}
            />
            {unlocked && (
              <span className="pointer-events-none absolute right-2 top-2 rounded-md border border-red-500/55 bg-red-950/85 px-2 py-0.5 text-xs font-semibold text-red-100 shadow-[0_0_14px_rgba(239,68,68,0.55)]">
                已集章
              </span>
            )}
          </div>
          <div className="flex flex-col gap-1 p-3 sm:p-4">
            <h2 className="text-center text-base font-semibold tracking-wide text-slate-100 sm:text-lg">
              {name}
            </h2>
            {subtitle && (
              <p
                className={`line-clamp-2 text-center text-xs leading-snug sm:text-sm ${unlocked ? 'text-cyan-200/75' : 'text-slate-500'}`}
              >
                {subtitle}
              </p>
            )}
            {!unlocked && (
              <p className="pt-1 text-center text-sm font-medium text-slate-500">
                NFC 未解鎖
              </p>
            )}
            {showLockHint && !unlocked && (
              <p className="stall-card-lock-hint pt-2 text-center" role="status">
                請至實體攤位尋找 NFC 貼紙以解鎖風味記憶
              </p>
            )}
          </div>
        </button>
      </motion.div>
    </motion.article>
  )
}

function StallStoryBody({ stall, titleId }) {
  return (
    <>
      <div className="modal-food-strip w-full px-3 pt-4">
        <img
          src={assetSrc(stall.foodImage)}
          alt=""
          className="mx-auto my-2 h-48 w-full max-w-md object-contain"
        />
      </div>

      <div className="modal-paper-body bg-amber-50 space-y-8 px-5 pb-10 pt-5 sm:px-7">
        <header className="space-y-2 border-b border-slate-200/80 pb-5">
          <h2
            id={titleId}
            className="text-2xl font-bold tracking-tight text-stone-800 sm:text-3xl"
          >
            {stall.name}
          </h2>
          <p className="body-paper text-base font-medium leading-relaxed text-stone-600 sm:text-lg">
            {stall.subtitle}
          </p>
        </header>

        <section className="space-y-3">
          <h3 className="stamp-heading">製作秘訣</h3>
          <p className="body-paper text-[0.95rem] sm:text-base">{stall.secret}</p>
        </section>

        <section className="space-y-3">
          <h3 className="stamp-heading stamp-heading--story">移民故事</h3>
          <p className="body-paper text-[0.95rem] sm:text-base">{stall.story}</p>
        </section>

        <section className="space-y-3" aria-label="語音導覽">
          <h3 className="stamp-heading">語音導覽</h3>
          {stall.audioUrl ? (
            <audio
              className="timetravel-audio mt-2 w-full"
              controls
              preload="metadata"
              src={stall.audioUrl}
            />
          ) : (
            <div className="timetravel-audio-placeholder mt-3">
              <p className="timetravel-audio-placeholder__label">語音檔即將上線</p>
              <p className="timetravel-audio-placeholder__hint">
                展館將為此攤位收錄口述歷史與環境音景。
              </p>
            </div>
          )}
        </section>

        <section className="space-y-3" aria-label="影音紀錄">
          <h3 className="stamp-heading">影音紀錄</h3>
          <div className="modal-video-placeholder mt-4 mb-4 flex aspect-video w-full items-center justify-center rounded-lg">
            <div className="flex flex-col items-center gap-2 text-center">
              <span className="text-2xl text-stone-500" aria-hidden>
                ▶
              </span>
              <p className="body-paper text-sm text-stone-500">
                影像紀錄建置中...
              </p>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

function TicketModal({ stall, onClose, titleId }) {
  const [arPhase, setArPhase] = useState(AR_PHASE.IDLE)
  const [cameraError, setCameraError] = useState(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  useEffect(() => {
    if (arPhase !== AR_PHASE.STREAMING) return undefined

    let cancelled = false
    ;(async () => {
      setCameraError(null)
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
          audio: false,
        })
        if (cancelled) {
          stopMediaStream(stream)
          return
        }
        streamRef.current = stream
        const v = videoRef.current
        if (v) {
          v.srcObject = stream
          await v.play().catch(() => {})
        }
      } catch {
        setCameraError(
          '無法啟用相機。請確認瀏覽器權限，或改以文字閱讀展覽內容。',
        )
      }
    })()

    return () => {
      cancelled = true
      if (streamRef.current) {
        stopMediaStream(streamRef.current)
        streamRef.current = null
      }
      if (videoRef.current) videoRef.current.srcObject = null
    }
  }, [arPhase])

  useEffect(() => {
    if (arPhase !== AR_PHASE.FLASH) return undefined
    const id = window.setTimeout(() => setArPhase(AR_PHASE.REVEAL), 100)
    return () => window.clearTimeout(id)
  }, [arPhase])

  useEffect(() => {
    if (arPhase !== AR_PHASE.REVEAL) return undefined
    const id = window.setTimeout(() => setArPhase(AR_PHASE.STORY), 1650)
    return () => window.clearTimeout(id)
  }, [arPhase])

  const startAr = useCallback(() => {
    setCameraError(null)
    setArPhase(AR_PHASE.STREAMING)
  }, [])

  const skipToStory = useCallback(() => {
    stopMediaStream(streamRef.current)
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setArPhase(AR_PHASE.STORY)
  }, [])

  const handleCapture = useCallback(() => {
    playShutterSound()
    stopMediaStream(streamRef.current)
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setArPhase(AR_PHASE.FLASH)
  }, [])

  const ipSrc = assetSrc(stall.ipImage)
  const ipClass = stall.ipImageClassName ?? ''

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="presentation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      <button
        type="button"
        aria-label="關閉"
        className="absolute inset-0 bg-blue-950/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="modal-exhibition-frame relative z-10 flex max-h-[min(92svh,900px)] w-full max-w-lg flex-col overflow-hidden sm:max-h-[85svh]"
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-exhibition-header flex shrink-0 items-center justify-between px-4 py-3">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/95">
            {arPhase === AR_PHASE.STORY ? '攤位故事' : '時空之眼'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/5 hover:text-cyan-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            aria-label="關閉"
          >
            <span className="text-2xl leading-none" aria-hidden>
              ×
            </span>
          </button>
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          {arPhase === AR_PHASE.IDLE && (
            <motion.div
              className="flex min-h-[min(52svh,420px)] flex-col items-center justify-center gap-8 px-6 py-12"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="timetravel-intro-panel text-center">
                <p className="timetravel-intro-kicker">CHRONO LENS</p>
                <p className="timetravel-intro-stall mt-3 text-lg tracking-wide text-slate-100">
                  {stall.name}
                </p>
                <p className="timetravel-intro-lead mt-4 max-w-xs text-sm font-light leading-relaxed text-slate-400">
                  透過鏡頭疊合舊時影像，完成對位後拍攝，讓色彩與敘事緩緩浮現。
                </p>
              </div>
              <button
                type="button"
                onClick={startAr}
                className="timetravel-eye-btn"
              >
                開啟時空之眼
              </button>
              <button
                type="button"
                onClick={skipToStory}
                className="timetravel-skip-link"
              >
                略過體驗，直接閱讀
              </button>
            </motion.div>
          )}

          {arPhase === AR_PHASE.STREAMING && (
            <motion.div
              className="flex min-h-[min(58svh,480px)] flex-col"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {cameraError ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-10 text-center">
                  <p className="text-sm font-light leading-relaxed text-slate-300">
                    {cameraError}
                  </p>
                  <button
                    type="button"
                    onClick={skipToStory}
                    className="timetravel-eye-btn timetravel-eye-btn--ghost"
                  >
                    改以文字閱讀
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative mx-3 mt-3 flex min-h-[280px] flex-1 overflow-hidden rounded-lg sm:min-h-[320px]">
                    <video
                      ref={videoRef}
                      className="absolute inset-0 h-full w-full object-cover"
                      playsInline
                      muted
                      autoPlay
                    />
                    <div className="ar-overlay-stack absolute inset-0">
                      <img
                        src={ipSrc}
                        alt=""
                        className={`ar-old-photo-layer ${ipClass}`}
                      />
                      <div className="ar-grain" aria-hidden />
                    </div>
                    <div className="ar-vintage-frame pointer-events-none" aria-hidden />
                  </div>
                  <div className="flex flex-col items-center gap-5 px-5 pb-8 pt-6">
                    <p
                      className="ar-aligning-hint text-center"
                      aria-live="polite"
                    >
                      Aligning...
                    </p>
                    <button
                      type="button"
                      onClick={handleCapture}
                      className="ar-capture-btn"
                      aria-label="拍攝並顯現色彩"
                    >
                      <span className="ar-capture-btn__inner" />
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {arPhase === AR_PHASE.STORY && (
            <motion.div
              className="max-h-[min(72svh,720px)] overflow-y-auto overscroll-contain"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <StallStoryBody stall={stall} titleId={titleId} />
            </motion.div>
          )}

          <AnimatePresence>
            {arPhase === AR_PHASE.FLASH && (
              <motion.div
                key="flash"
                className="ar-flash-layer"
                role="presentation"
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.08 }}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {arPhase === AR_PHASE.REVEAL && (
              <motion.div
                key="reveal"
                className="ar-reveal-root"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <motion.div
                  className="ar-reveal-stage"
                  initial={{ scale: 0.78, opacity: 0.95 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: 1.15,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <div className="ar-reveal-img-wrap">
                    <img
                      src={ipSrc}
                      alt=""
                      className={`ar-reveal-color ${ipClass}`}
                    />
                    <div
                      className="ar-reveal-ink"
                      style={{ backgroundImage: `url(${ipSrc})` }}
                    />
                  </div>
                  <div className="ar-reveal-frame" aria-hidden />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}

function App() {
  const [unlockedIds, setUnlockedIds] = useState(() => readStoredUnlockedIds())
  const [selected, setSelected] = useState(null)
  const [highlightedId, setHighlightedId] = useState(null)
  const highlightTimerRef = useRef(null)
  const modalTitleId = useId()

  const stallsWithUnlock = useMemo(
    () =>
      stalls.map((s) => ({
        ...s,
        unlocked: unlockedIds.has(s.id),
      })),
    [unlockedIds],
  )

  const collected = unlockedIds.size

  const unlockStallAndOpenModal = useCallback((id) => {
    const stall = stalls.find((s) => s.id === id)
    if (!stall) return
    setUnlockedIds((prev) => {
      const next = new Set(prev)
      next.add(id)
      saveUnlockedIds(next)
      return next
    })
    setSelected({ ...stall, unlocked: true })
  }, [])

  /** 報告展示：全部解鎖（5/5），寫入 localStorage */
  const reportUnlockAll = useCallback(() => {
    const allIds = stalls.map((s) => s.id)
    const next = new Set(allIds)
    setUnlockedIds(next)
    try {
      localStorage.setItem('unlockedStalls', JSON.stringify(allIds))
    } catch {
      /* ignore */
    }
    saveUnlockedIds(next)
  }, [])

  /** 報告展示：清空進度 */
  const reportResetAll = useCallback(() => {
    try {
      localStorage.removeItem(UNLOCKED_STORAGE_KEY)
      localStorage.removeItem('unlockedStalls')
    } catch {
      /* ignore */
    }
    setUnlockedIds(new Set())
    setSelected(null)
  }, [])

  /** 魚丸伯仔 = stalls id 3 */
  const reportOpenFishBallModal = useCallback(() => {
    unlockStallAndOpenModal(3)
  }, [unlockStallAndOpenModal])

  useEffect(() => {
    function applyStallFromUrl() {
      const params = new URLSearchParams(window.location.search)
      const stallParam = params.get('stall')
      if (!stallParam) return
      const id = Number.parseInt(stallParam, 10)
      if (!Number.isFinite(id)) return
      unlockStallAndOpenModal(id)
    }

    applyStallFromUrl()
    window.addEventListener('popstate', applyStallFromUrl)
    return () => window.removeEventListener('popstate', applyStallFromUrl)
  }, [unlockStallAndOpenModal])

  const clearHighlightLater = useCallback(() => {
    if (highlightTimerRef.current) {
      window.clearTimeout(highlightTimerRef.current)
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedId(null)
      highlightTimerRef.current = null
    }, 2200)
  }, [])

  const focusStallFromMap = useCallback(
    (stallId) => {
      setHighlightedId(stallId)
      window.requestAnimationFrame(() => {
        document
          .getElementById(`stall-card-${stallId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
      clearHighlightLater()
    },
    [clearHighlightLater],
  )

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current)
    }
  }, [])

  const closeModal = useCallback(() => {
    setSelected(null)
  }, [])

  const openModal = useCallback((stall) => {
    setSelected(stall)
  }, [])

  const mapRouteComplete = collected === TOTAL

  return (
    <div className="exhibition-app bg-blue-950">
      <div className="exhibition-orbs" aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <div className="exhibition-content mx-auto flex w-full max-w-lg flex-col gap-10 px-4 pb-16 pt-[max(1.75rem,env(safe-area-inset-top))] sm:gap-12 sm:px-6 lg:max-w-3xl">
        <motion.header
          className="shrink-0 space-y-2 pt-4 sm:pt-6"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="title-exhibition text-center text-2xl sm:text-3xl">
            廟口風味集章
          </h1>
          <p className="text-center text-xs tracking-[0.25em] text-slate-400 sm:text-sm">
            基隆廟口 · 沉浸式數位展
          </p>
        </motion.header>

        <section className="shrink-0 space-y-4" aria-label="探索進度">
          <ProgressBar collected={collected} total={TOTAL} />
        </section>

        <div className="section-divider" aria-hidden />

        <StallMapArea
          complete={mapRouteComplete}
          onPinSelect={focusStallFromMap}
          unlockedIds={unlockedIds}
        />

        <div className="flex flex-col items-center gap-2 px-1 sm:px-0">
          <a
            href={GOOGLE_MAPS_ROUTE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="route-button"
          >
            🗺️ 開啟基隆美食實境導覽地圖
          </a>
        </div>

        <div className="section-divider" aria-hidden />

        <section aria-label="攤位集章">
          <h2 className="section-heading mb-5 text-center text-base sm:text-lg">
            風味集章冊
          </h2>
          <motion.div
            className="grid grid-cols-2 gap-4 sm:gap-5 lg:gap-6"
            variants={listVariants}
            initial="hidden"
            animate="show"
          >
            {stallsWithUnlock.map((stall) => (
              <StallCard
                key={stall.id}
                stall={stall}
                onOpen={openModal}
                highlighted={highlightedId === stall.id}
              />
            ))}
          </motion.div>
        </section>

        <div className="section-divider" aria-hidden />

        <section
          className="rounded-xl border border-red-400/60 bg-red-900/80 px-4 py-4 text-white shadow-[0_0_24px_rgba(127,29,29,0.45)] sm:px-5 sm:py-5"
          aria-label="報告展示專用控制台"
        >
          <h2 className="mb-3 text-center text-sm font-semibold tracking-[0.2em] text-white sm:text-base">
            報告展示專用控制台
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-center">
            <button
              type="button"
              onClick={reportUnlockAll}
              className="rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-left text-sm font-medium text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:min-w-[14rem] sm:text-center"
            >
              🟢 模擬 NFC 感應：全部解鎖
            </button>
            <button
              type="button"
              onClick={reportResetAll}
              className="rounded-lg border border-white/25 bg-black/20 px-4 py-2.5 text-left text-sm font-medium text-white transition hover:bg-black/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:min-w-[14rem] sm:text-center"
            >
              🔴 重設所有進度
            </button>
            <button
              type="button"
              onClick={reportOpenFishBallModal}
              className="rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-left text-sm font-medium text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:min-w-[14rem] sm:text-center"
            >
              🔍 測試：開啟魚丸伯互動
            </button>
          </div>
        </section>

        <footer className="exhibition-footer pb-4 pt-2 text-center">
          KEELUNG TEMPLE NIGHT MARKET · NFC TOUR
        </footer>
      </div>

      <AnimatePresence>
        {selected && (
          <TicketModal
            key={selected.id}
            stall={selected}
            onClose={closeModal}
            titleId={modalTitleId}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
