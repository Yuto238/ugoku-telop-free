import { useMemo, useState } from 'react'
import { ArrowRight, Check, Copy, Download, Sparkles, Wand2, Zap } from 'lucide-react'
import { animations } from './animations'
import { fontOptions } from './fonts'
import { textColorOptions } from './colors'
import CanvasPreview from './CanvasPreview'
import { generateMp4 } from './mp4Renderer'

const PRO_URL = 'https://ugoku-telop.booth.pm/'

const proFeatures = [
  '台本から複数テロップを一括生成',
  'MP4素材として書き出し',
  'ZIP一括ダウンロード',
  '用途別プリセット',
  '複数セグメント管理',
  'より細かい文字スタイル調整',
  '商用向けワークフロー',
]

function AnimationPreview({ text, selectedAnimation }) {
  const displayText = text.trim() || '一味違うリールに'
  const letters = [...displayText]

  if (selectedAnimation === 'typewriter') {
    return (
      <div className="previewText typewriterText" style={{ '--chars': letters.length }}>
        {displayText}
      </div>
    )
  }

  if (selectedAnimation === 'letter-drop') {
    return (
      <div className="letterDropText">
        {letters.map((char, index) => (
          <span key={`${char}-${index}`} style={{ animationDelay: `${index * 0.045}s` }}>
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </div>
    )
  }

  if (selectedAnimation === 'label-reveal') {
    return (
      <div className="labelRevealWrap">
        <span className="labelRevealText">{displayText}</span>
      </div>
    )
  }

  return (
    <div key={`${selectedAnimation}-${displayText}`} className={`previewText ${selectedAnimation}`}>
      {displayText}
    </div>
  )
}

function App() {
  const [inputText, setInputText] = useState('一味違うリールに')
  const [selectedAnimation, setSelectedAnimation] = useState('pop-in')
  const [selectedFontId, setSelectedFontId] = useState('noto-sans')
  const [textColorMode, setTextColorMode] = useState('white')
  const [textDirection, setTextDirection] = useState('horizontal')
  const [textScaleX, setTextScaleX] = useState(1)
  const [textScaleY, setTextScaleY] = useState(1)
  const [copied, setCopied] = useState(false)

  // MP4 generation state
  const [mp4Status, setMp4Status] = useState('idle') // idle | loading | generating | done | error
  const [mp4Progress, setMp4Progress] = useState(0)
  const [mp4Url, setMp4Url] = useState(null)
  const [mp4Filename, setMp4Filename] = useState('')

  const selectedInfo = useMemo(
    () => animations.find((item) => item.id === selectedAnimation) ?? animations[0],
    [selectedAnimation],
  )
  const selectedFont = useMemo(
    () => fontOptions.find((font) => font.id === selectedFontId) ?? fontOptions[0],
    [selectedFontId],
  )
  const selectedTextColor = useMemo(
    () => textColorOptions.find((item) => item.id === textColorMode) ?? textColorOptions[0],
    [textColorMode],
  )

  const copyCssClass = async () => {
    try {
      await navigator.clipboard.writeText(selectedAnimation)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      setCopied(false)
    }
  }

  const goPro = () => {
    window.open(PRO_URL, '_blank', 'noopener,noreferrer')
  }

  const handleGenerateMp4 = async () => {
    if (mp4Url) {
      URL.revokeObjectURL(mp4Url)
      setMp4Url(null)
    }
    setMp4Progress(0)
    setMp4Status('loading')

    try {
      const { blob, filename } = await generateMp4({
        text: inputText.trim() || '一味違うリールに',
        animation: selectedAnimation,
        fontFamily: selectedFont.family,
        textDirection,
        textScaleX,
        textScaleY,
        textColor: selectedTextColor,
        width: 1080,
        height: 1920,
        fps: 30,
        duration: 3,
        onProgress: (pct) => {
          if (pct > 5) setMp4Status('generating')
          setMp4Progress(pct)
        },
      })

      const url = URL.createObjectURL(blob)
      setMp4Url(url)
      setMp4Filename(filename)
      setMp4Status('done')

      // auto download
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch (err) {
      console.error(err)
      setMp4Status('error')
    }
  }

  const isGenerating = mp4Status === 'loading' || mp4Status === 'generating'

  return (
    <main>
      <section className="hero">
        <div className="heroGlow heroGlowOne" />
        <div className="heroGlow heroGlowTwo" />

        <div className="nav">
          <div className="brand">
            <span className="brandIcon"><Sparkles size={18} /></span>
            <span>Ugoku Telop Free</span>
          </div>
          <button className="navButton" onClick={goPro}>
            Pro版を見る <ArrowRight size={16} />
          </button>
        </div>

        <div className="heroGrid">
          <div className="heroCopy">
            <div className="eyebrow">FREE TEXT ANIMATION TOOL</div>
            <h1>
              ショート動画に<br />
              使える<span>動くテロップ</span>を無料で試そう。
            </h1>
            <p>
              好きな文字を入力して、リールやショート動画に使えるテキストアニメーションをすぐにプレビューできます。
              グリーンバックMP4として保存もできます。台本からまとめて作りたい方はPro版へ。
            </p>
            <div className="heroActions">
              <a className="primaryButton" href="#try">
                今すぐ試す <Wand2 size={18} />
              </a>
              <button className="secondaryButton" onClick={goPro}>
                Pro版を見る <ArrowRight size={18} />
              </button>
            </div>
          </div>

          <div className="heroDemo">
            <div className="phoneFrame">
              <div className="phoneBadge">LIVE PREVIEW</div>
              <CanvasPreview
                text={inputText.trim() || '一味違うリールに'}
                animation={selectedAnimation}
                fontFamily={selectedFont.family}
                textDirection={textDirection}
                textScaleX={textScaleX}
                textScaleY={textScaleY}
                textColor={selectedTextColor}
                variant="hero"
                className="canvasPreview hero"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="steps">
        <div className="stepCard"><span>01</span><h3>文字を入力</h3><p>ショート動画に使いたい言葉を入れるだけ。</p></div>
        <div className="stepCard"><span>02</span><h3>動きを選ぶ</h3><p>ポップ、おしゃれ、Vlog風などから選択。</p></div>
        <div className="stepCard"><span>03</span><h3>MP4で保存</h3><p>グリーンバックMP4を1本ダウンロード。</p></div>
      </section>

      <section id="try" className="studio">
        <div className="studioHeader">
          <div>
            <div className="eyebrow dark">TRY IT</div>
            <h2>テキストアニメーションを試す</h2>
            <p>入力した文字が、選んだアニメーションで動きます。</p>
          </div>
          <button className="copyButton" onClick={copyCssClass}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'コピーしました' : 'クラス名をコピー'}
          </button>
        </div>

        <div className="studioGrid">
          <aside className="controlPanel">
            <label>
              表示したいテキスト
              <input
                value={inputText}
                onChange={(event) => setInputText(event.target.value)}
                placeholder="一味違うリールに"
              />
            </label>

            <label className="fontSelectWrap">
              フォントを選ぶ
              <select
                value={selectedFontId}
                onChange={(event) => setSelectedFontId(event.target.value)}
              >
                {fontOptions.map((font) => (
                  <option key={font.id} value={font.id}>{font.label}</option>
                ))}
              </select>
              <div className="fontHelp">
                <span>選択中: {selectedFont.label}</span>
                <p>{selectedFont.description}</p>
                <div
                  className="fontSampleText"
                  style={{ fontFamily: `"${selectedFont.family}", system-ui, sans-serif` }}
                >
                  サンプル: これはフォント見本です。
                </div>
              </div>
            </label>

            <div className="textStyleBox">
              <strong>文字スタイル設定</strong>
              
              <label>
                文字色
                <select
                  value={textColorMode}
                  onChange={(event) => setTextColorMode(event.target.value)}
                >
                  {textColorOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="colorSelectRow">
                <div className="styleHint">{selectedTextColor.description}</div>
                <div
                  className="colorSwatch"
                  style={{
                    background:
                      selectedTextColor.type === 'gradient'
                        ? `linear-gradient(135deg, ${selectedTextColor.colors.join(', ')})`
                        : selectedTextColor.color
                  }}
                />
              </div>

              <label>
                文字方向
                <select value={textDirection} onChange={(event) => setTextDirection(event.target.value)}>
                  <option value="horizontal">横書き</option>
                  <option value="vertical">縦書き</option>
                </select>
              </label>

              <label>
                文字の横幅: {textScaleX.toFixed(2)}
                <input
                  type="range"
                  min="0.8"
                  max="1.3"
                  step="0.05"
                  value={textScaleX}
                  onChange={(event) => setTextScaleX(Number(event.target.value))}
                />
              </label>

              <label>
                文字の縦幅: {textScaleY.toFixed(2)}
                <input
                  type="range"
                  min="0.8"
                  max="1.3"
                  step="0.05"
                  value={textScaleY}
                  onChange={(event) => setTextScaleY(Number(event.target.value))}
                />
              </label>

              <p>
                横書き・縦書きを切り替えたり、文字の縦横比を調整できます。
                縦書きは短い言葉向けです。
              </p>
            </div>

            <div className="selectedBox">
              <span>選択中</span>
              <strong>{selectedInfo.name}</strong>
              <p>{selectedInfo.description}</p>
            </div>

            {/* MP4 generate button */}
            <button
              className="mp4Button"
              onClick={handleGenerateMp4}
              disabled={isGenerating}
            >
              <Download size={18} />
              {isGenerating
                ? `MP4生成中 ${mp4Progress}%`
                : 'グリーンバックMP4を作成'}
            </button>

            {/* Progress bar */}
            {isGenerating && (
              <div className="mp4ProgressWrap">
                <div className="mp4ProgressBar" style={{ width: `${mp4Progress}%` }} />
                <p className="mp4ProgressNote">
                  {mp4Status === 'loading'
                    ? '初回はMP4変換エンジンの読み込みに少し時間がかかります…'
                    : `フレームを生成中 ${mp4Progress}%`}
                </p>
              </div>
            )}

            {/* Done: re-download link */}
            {mp4Status === 'done' && mp4Url && (
              <div className="mp4DoneBox">
                <Check size={16} />
                <span>ダウンロード完了</span>
                <a href={mp4Url} download={mp4Filename} className="mp4RedownloadLink">
                  もう一度ダウンロードする
                </a>
              </div>
            )}

            {/* Error */}
            {mp4Status === 'error' && (
              <div className="mp4ErrorBox">
                MP4生成に失敗しました。ブラウザを再読み込みして、もう一度お試しください。
              </div>
            )}

            <div className="proMini">
              <Zap size={18} />
              <div>
                <strong>台本からまとめて作りたい？</strong>
                <p>Pro版なら複数のMP4テロップ素材を一括生成できます。</p>
                <button className="proMiniButton" onClick={goPro}>
                  動くテロップメーカー Proを見る <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </aside>

          <div className="previewPanel">
            <div className="shortCanvas">
              <CanvasPreview
                text={inputText}
                animation={selectedAnimation}
                fontFamily={selectedFont.family}
                textDirection={textDirection}
                textScaleX={textScaleX}
                textScaleY={textScaleY}
                textColor={selectedTextColor}
                variant="studio"
                className="canvasPreview green"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="gallery">
        <div className="sectionTitle">
          <div className="eyebrow dark">ANIMATION GALLERY</div>
          <h2>アニメーション一覧</h2>
          <p>カードを押すと、上のプレビューに反映されます。</p>
        </div>

        <div className="animationGrid">
          {animations.map((item) => (
            <button
              key={item.id}
              className={`animationCard ${selectedAnimation === item.id ? 'active' : ''}`}
              onClick={() => setSelectedAnimation(item.id)}
            >
              <div className="cardTop">
                <span className="tag">{item.tag}</span>
                {selectedAnimation === item.id && <span className="activeDot">選択中</span>}
              </div>
              <div className="miniPreview">
                <AnimationPreview text="Sample" selectedAnimation={item.id} />
              </div>
              <h3>{item.name}</h3>
              <p>{item.description}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="proSection">
        <div className="proCard">
          <div>
            <div className="eyebrow gold">PRO VERSION</div>
            <h2>台本からまとめて作りたい方へ</h2>
            <p>
              Pro版では、台本を貼り付けるだけで複数のMP4テロップ素材を一括生成できます。
              リール・ショート動画・店舗紹介動画の編集を、もっと速く。
            </p>
          </div>

          <div className="featureGrid">
            {proFeatures.map((feature) => (
              <div key={feature} className="featureItem"><Check size={16} /><span>{feature}</span></div>
            ))}
          </div>

          <button className="proButton" onClick={goPro}>動くテロップメーカー Proを見る <ArrowRight size={18} /></button>
        </div>
      </section>

      <section className="compare">
        <div className="sectionTitle"><div className="eyebrow dark">FREE / PRO</div><h2>無料版とPro版の違い</h2></div>
        <div className="compareGrid">
          <div className="compareCard">
            <h3>Free</h3>
            <ul>
              <li>1つのテキストを試せる</li>
              <li>ブラウザ上でプレビュー</li>
              <li>MP4を1本ずつ作成</li>
              <li>フォント選択</li>
              <li>文字色変更</li>
              <li>グラデーション文字</li>
              <li>縦書き / 横書き</li>
              <li>文字の縦横比調整</li>
              <li>無料で体験</li>
            </ul>
          </div>
          <div className="compareCard highlight">
            <h3>Pro</h3>
            <ul>
              <li>台本から複数テロップを一括生成</li>
              <li>MP4素材として書き出し</li>
              <li>ZIP一括ダウンロード</li>
              <li>用途別プリセット</li>
              <li>複数セグメント管理</li>
              <li>より細かい文字スタイル調整</li>
              <li>商用利用OK</li>
            </ul>
          </div>
        </div>
      </section>

      <footer><p>© Ugoku Telop Maker Free</p><button onClick={goPro}>Pro版を見る</button></footer>
    </main>
  )
}

export default App
