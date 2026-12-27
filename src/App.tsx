import { useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  Boxes, Building2, Camera, Check, ChevronDown, Clapperboard, CloudUpload,
  Compass, Download, FolderOpen, Image as ImageIcon, Layers3, Menu, Palette,
  Plus, Search, Settings2, ShieldCheck, Sparkles, Users, WandSparkles, X
} from 'lucide-react'

type Game = { id: string; name: string; style: string; description: string; accent: string }
type Asset = { id: string; name: string; category: string; game: string; status: string; image: string; license: string; createdAt: string }

const games: Game[] = [
  { id: 'apocalypse', name: '末世求生遊戲', style: 'Stylized Semi-Realistic 3D Anime RPG', description: '末世商店・避難所・NPC・探索戰鬥', accent: '#d79b69' },
  { id: 'new-city', name: '新城計畫', style: 'Realistic Modern 3D City', description: '現代亞洲城市・建築・道路・交通', accent: '#70a9c9' },
]
const studios = [
  { id: 'items', name: '物品美術室', en: 'ITEMS', detail: '道具、食物、武器、裝備', icon: Boxes },
  { id: 'characters', name: '角色美術室', en: 'CHARACTERS', detail: 'NPC、敵人、動物、服裝', icon: Users },
  { id: 'scenes', name: '場景美術室', en: 'ENVIRONMENTS', detail: '商店、基地、城市、室內外', icon: Compass },
  { id: 'buildings', name: '建築美術室', en: 'ARCHITECTURE', detail: '住宅、商業建築、公共設施', icon: Building2 },
  { id: 'motion', name: '動畫特效室', en: 'MOTION & VFX', detail: '角色動作、技能、粒子特效', icon: Clapperboard },
  { id: 'ui', name: 'UI 美術室', en: 'GAME UI', detail: '背包、商店、介面、圖示', icon: Layers3 },
]
const initialAssets: Asset[] = [
  { id: 'AP-ITEM-0001', name: '醫療補給箱', category: '物品', game: 'apocalypse', status: '規格待確認', image: '', license: '尚未確認', createdAt: '示範資料' },
  { id: 'AP-CHAR-0001', name: '避難所醫療人員', category: '角色', game: 'apocalypse', status: '需求草稿', image: '', license: '自製需求', createdAt: '示範資料' },
  { id: 'NC-BLD-0001', name: '現代住宅大樓', category: '建築', game: 'new-city', status: '需求草稿', image: '', license: '自製需求', createdAt: '示範資料' },
]

function readAssets(): Asset[] {
  try { return JSON.parse(localStorage.getItem('agaf-assets') || 'null') || initialAssets } catch { return initialAssets }
}

export default function App() {
  const [gameId, setGameId] = useState('apocalypse')
  const [active, setActive] = useState('overview')
  const [assets, setAssets] = useState<Asset[]>(readAssets)
  const [query, setQuery] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState('物品')
  const [newImage, setNewImage] = useState('')
  const [newFileName, setNewFileName] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const game = games.find(g => g.id === gameId) || games[0]
  const filteredAssets = useMemo(() => assets.filter(a => a.game === gameId && (a.name.toLowerCase().includes(query.toLowerCase()) || a.category.includes(query) || a.id.toLowerCase().includes(query.toLowerCase()))), [assets, gameId, query])

  function saveAssets(next: Asset[]) {
    setAssets(next)
    try { localStorage.setItem('agaf-assets', JSON.stringify(next)) } catch { setNotice('瀏覽器儲存空間不足，請減少大型圖片或改用正式雲端儲存。') }
  }
  function selectFile(file?: File) {
    if (!file) return
    if (!file.type.startsWith('image/')) { setNotice('目前原型只接受圖片檔案。'); return }
    const reader = new FileReader()
    reader.onload = () => { setNewImage(String(reader.result || '')); setNewFileName(file.name) }
    reader.readAsDataURL(file)
  }
  function addAsset() {
    if (!newName.trim()) { setNotice('請先輸入素材名稱。'); return }
    const asset: Asset = { id: (gameId === 'apocalypse' ? 'AP' : 'NC') + '-ASSET-' + String(Date.now()).slice(-7), name: newName.trim(), category: newCategory, game: gameId, status: '待審核', image: newImage, license: '待確認', createdAt: new Date().toLocaleDateString('zh-TW') }
    saveAssets([asset, ...assets])
    setNewName(''); setNewImage(''); setNewFileName(''); setShowUpload(false); setNotice('素材已加入目前裝置的素材庫。')
  }
  function exportManifest() {
    const data = JSON.stringify(filteredAssets.map(({ image, ...rest }) => rest), null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = gameId + '-asset-manifest.json'; a.click(); URL.revokeObjectURL(url)
  }

  const nav = [
    { id: 'overview', label: '工作室總覽', icon: Palette },
    { id: 'studios', label: '六大美術工作室', icon: WandSparkles },
    { id: 'assets', label: '素材管理中心', icon: FolderOpen },
    { id: 'profiles', label: '美術規格設定', icon: Settings2 },
  ]

  return <div className="app-shell">
    <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
      <div className="brand"><div className="brand-mark"><Sparkles size={20}/></div><div><strong>ART FACTORY</strong><small>AI GAME PRODUCTION</small></div><button className="icon-btn close-menu" onClick={() => setMenuOpen(false)}><X size={19}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <div className="game-switcher"><span className="game-dot" style={{ background: game.accent }}/><select value={gameId} onChange={e => { setGameId(e.target.value); setActive('overview') }}>{games.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select><ChevronDown size={15}/></div>
      <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.id} className={active === item.id ? 'nav-item selected' : 'nav-item'} onClick={() => { setActive(item.id); setMenuOpen(false) }}><Icon size={18}/><span>{item.label}</span></button> })}</nav>
      <div className="sidebar-bottom"><div className="secure"><ShieldCheck size={16}/><span>素材授權與來源追蹤</span></div><small>PROTOTYPE 0.1.0</small></div>
    </aside>
    {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="關閉選單"/>}
    <main className="main">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMenuOpen(true)}><Menu/></button><div className="crumb">工作室 <span>/</span> {nav.find(n => n.id === active)?.label}</div><div className="top-actions"><span className="local-tag"><span/> 本機原型</span><button className="avatar">AG</button></div></header>
      <div className="content">
        <section className="welcome"><div><div className="eyebrow">CROSS-GAME CREATIVE WORKSPACE</div><h1>{active === 'overview' ? '讓每款遊戲，都有自己的美術世界。' : nav.find(n => n.id === active)?.label}</h1><p>{active === 'overview' ? '從需求、生成、審核到匯出，集中管理所有遊戲美術資產。' : '目前專案：' + game.name + '。切換專案即可使用獨立的美術規格與素材清單。'}</p></div><button className="primary-btn" onClick={() => setShowUpload(true)}><Plus size={17}/> 新增素材</button></section>

        {active === 'overview' && <>
          <section className="project-banner" style={{ '--accent': game.accent } as CSSProperties}><div className="banner-orb"/><div className="project-info"><span className="eyebrow">ACTIVE GAME PROFILE</span><h2>{game.name}</h2><p>{game.description}</p><div className="style-chip"><Palette size={14}/>{game.style}</div></div><div className="banner-icon"><Sparkles size={54}/></div></section>
          <div className="section-heading"><div><span className="eyebrow">PRODUCTION PIPELINE</span><h2>六大美術工作室</h2></div><button className="text-btn" onClick={() => setActive('studios')}>查看全部 <span>→</span></button></div>
          <section className="studio-grid">{studios.map(s => { const Icon = s.icon; return <button className="studio-card" key={s.id} onClick={() => setActive('studios')}><div className="studio-icon"><Icon size={21}/></div><span className="studio-en">{s.en}</span><strong>{s.name}</strong><small>{s.detail}</small><span className="card-arrow">↗</span></button> })}</section>
          <div className="section-heading"><div><span className="eyebrow">ASSET LIBRARY</span><h2>最近素材</h2></div><button className="text-btn" onClick={() => setActive('assets')}>管理素材 <span>→</span></button></div>
          <AssetList assets={filteredAssets.slice(0, 3)} />
        </>}

        {active === 'studios' && <section className="studio-grid studio-grid-large">{studios.map(s => { const Icon = s.icon; return <button className="studio-card" key={s.id} onClick={() => { setActive('assets'); setQuery(s.name.replace('美術室','')) }}><div className="studio-icon"><Icon size={22}/></div><span className="studio-en">{s.en}</span><strong>{s.name}</strong><small>{s.detail}</small><span className="card-arrow">↗</span></button> })}</section>}

        {active === 'assets' && <><div className="asset-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="搜尋素材名稱、分類或 ID..."/></div><button className="secondary-btn" onClick={exportManifest}><Download size={16}/> 匯出清單</button></div><AssetList assets={filteredAssets}/></>}

        {active === 'profiles' && <div className="profile-grid">{games.map(g => <article className="profile-card" key={g.id}><div className="profile-top"><span className="game-dot" style={{ background: g.accent }}/><span>GAME PROFILE</span></div><h3>{g.name}</h3><p>{g.style}</p><small>{g.description}</small><div className="profile-foot">獨立風格設定・獨立素材空間</div></article>)}</div>}
      </div>
    </main>

    {showUpload && <div className="modal-backdrop" onClick={() => setShowUpload(false)}><section className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">ASSET INTAKE</span><h2>新增遊戲素材</h2></div><button className="icon-btn" onClick={() => setShowUpload(false)}><X/></button></div><label>素材名稱<input value={newName} onChange={e => setNewName(e.target.value)} placeholder="例如：醫療補給箱"/></label><label>素材分類<select value={newCategory} onChange={e => setNewCategory(e.target.value)}>{['物品','角色','場景','建築','動畫特效','UI'].map(c => <option key={c}>{c}</option>)}</select></label><button className="upload-zone" onClick={() => fileRef.current?.click()}><CloudUpload size={25}/><strong>{newFileName || '選擇圖片檔案'}</strong><small>PNG、JPG、WebP（原型儲存於目前瀏覽器）</small></button><input ref={fileRef} type="file" accept="image/*" hidden onChange={e => selectFile(e.target.files?.[0])}/>{newImage && <img className="upload-preview" src={newImage} alt="素材預覽"/>}<div className="modal-actions"><button className="secondary-btn" onClick={() => setShowUpload(false)}>取消</button><button className="primary-btn" onClick={addAsset}><Check size={16}/> 加入素材庫</button></div></section></div>}
    {notice && <button className="toast" onClick={() => setNotice('')}>{notice}<X size={15}/></button>}
  </div>
}

function AssetList({ assets }: { assets: Asset[] }) {
  if (!assets.length) return <div className="empty-state"><ImageIcon size={30}/><strong>目前沒有符合條件的素材</strong><span>新增素材或調整搜尋條件。</span></div>
  return <div className="asset-list">{assets.map(a => <article className="asset-row" key={a.id}><div className="asset-thumb">{a.image ? <img src={a.image} alt={a.name}/> : <ImageIcon size={23}/>}</div><div className="asset-meta"><strong>{a.name}</strong><span>{a.id} ・ {a.category}</span></div><span className="status-pill">{a.status}</span><span className="license-label">授權：{a.license}</span></article>)}</div>
}
