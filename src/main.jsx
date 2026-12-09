import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ArrowRight, BarChart3, Box, ChartNoAxesCombined, ChevronDown, CircleHelp, Cpu, Funnel, ImagePlus, Layers3, LoaderCircle, ScanSearch, SlidersHorizontal, Sparkles, Target, Upload } from 'lucide-react';
import { categories, examples } from '../data/products.mjs';
import { defaultWeights, forecastFor, methods, rankMatches } from './planning.mjs';
import { Curve } from './Curve.jsx';
import { requestMatch } from './request-match.mjs';
import './styles.css';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const labels = { hybrid: 'Hybrid', visual: 'Visual', semantic: 'Semantic', commercial: 'Commercial' };
const matchingDescriptions = {
  visual: 'Matches products using CLIP image embeddings.',
  semantic: 'Matches products using CLIP text embeddings.',
  commercial: 'Matches products using structured commercial attributes and business rules.',
};
const signalList = new Intl.ListFormat('en-GB', { style: 'long', type: 'conjunction' });
function readExample(item) {
  return { name: item.name, description: item.description, category: item.category, price: String(item.price),
    preview: item.image, image: null, example: item.id };
}

function Sparkline({ sales }) {
  const top = Math.max(...sales);
  const points = sales.map((units, week) => `${3 + week * 10},${24 - units * 20 / top}`).join(' ');
  return <svg viewBox="0 0 76 27" className="sparkline" role="img" aria-label={`Weekly sales: ${sales.join(', ')}`}><polyline points={points} stroke="#7b8867" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function ComparablePhoto({ item }) {
  const [preview, setPreview] = useState(null);

  function showPreview(event) {
    const thumbnail = event.currentTarget.getBoundingClientRect();
    const size = Math.min(320, window.innerWidth - 24, window.innerHeight - 24);
    const left = thumbnail.right + size + 24 <= window.innerWidth
      ? thumbnail.right + 12
      : Math.max(12, thumbnail.left - size - 12);
    const top = Math.max(12, Math.min(
      thumbnail.top + (thumbnail.height - size) / 2, window.innerHeight - size - 12,
    ));
    setPreview({ left, top, width: size, height: size });
  }

  useEffect(() => {
    if (!preview) return;
    const close = () => setPreview(null);
    const dismiss = event => { if (event.key === 'Escape') close(); };
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    window.addEventListener('keydown', dismiss);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('keydown', dismiss);
    };
  }, [preview]);

  return <>
    <a className="comparable-photo" href={item.image} target="_blank" rel="noopener"
      aria-label={`Open larger photo of ${item.name} in a new tab`}
      onPointerEnter={event => { if (event.pointerType !== 'touch') showPreview(event); }}
      onPointerLeave={() => setPreview(null)} onFocus={showPreview} onBlur={() => setPreview(null)}>
      <img src={item.image} alt=""/>
    </a>
    {preview && createPortal(
      <div className="comparable-photo-preview" style={preview} aria-hidden="true">
        <img src={item.image} alt=""/>
      </div>, document.body,
    )}
  </>;
}

function App() {
  const [draft, setDraft] = useState(() => readExample(examples[0]));
  const [model, setModel] = useState({ state: 'loading' });
  const [result, setResult] = useState(null);
  const [method, setMethod] = useState('hybrid');
  const [weights, setWeights] = useState(defaultWeights);
  const [excluded, setExcluded] = useState(new Set());
  const [weightPanel, setWeightPanel] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const initial = useRef(false);
  const busy = useRef(false);
  const picker = useRef(null);

  useEffect(() => {
    let live = true;
    let timer;
    async function check() {
      try {
        const response = await fetch('/api/status', { signal: AbortSignal.timeout(4000) });
        if (!response.ok) throw new Error();
        const status = await response.json();
        if (!live) return;
        setModel(status);
        if (status.state === 'loading') timer = setTimeout(check, 500);
      } catch {
        if (!live) return;
        setModel(previous => ({ ...previous, state: 'disconnected', error: 'Connecting to the local backend. Verify that LaunchIQ is running.' }));
        timer = setTimeout(check, 1800);
      }
    }
    void check();
    return () => { live = false; clearTimeout(timer); };
  }, []);

  useEffect(() => {
    const preview = draft.preview;
    return () => { if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview); };
  }, [draft.preview]);

  async function match(product) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError('');
    try {
      const payload = await requestMatch(product);
      setResult({ ...payload, product });
      setExcluded(new Set());
    } catch (cause) {
      setError(cause.message);
    } finally {
      setPending(false);
      busy.current = false;
    }
  }

  useEffect(() => {
    if (model.state === 'ready' && !initial.current) {
      initial.current = true;
      if (draft.example === examples[0].id && draft.name === examples[0].name &&
        draft.description === examples[0].description && draft.price === String(examples[0].price) &&
        draft.category === examples[0].category) void match(draft);
    }
  }, [model.state, draft]);

  function useFile(file) {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      setError('Choose a PNG, JPEG or WebP image up to 8 MiB.');
      return;
    }
    setError('');
    setDraft(previous => ({ ...previous, image: file, preview: URL.createObjectURL(file), example: null }));
  }

  const configuredSignals = Object.keys(weights).filter(signal => weights[signal] > 0);
  const hybridSignals = configuredSignals.length ? configuredSignals : Object.keys(defaultWeights);
  const usesAI = method === 'visual' || method === 'semantic' ||
    (method === 'hybrid' && hybridSignals.some(signal => signal !== 'commercial'));
  const matchingTitle = usesAI
    ? (method === 'hybrid' ? 'AI-assisted matching' : 'AI-powered matching')
    : 'Rule-based matching';
  const matchingDescription = method === 'hybrid'
    ? !usesAI ? matchingDescriptions.commercial
      : hybridSignals.length === 3
        ? 'Combines AI-powered visual and semantic similarity with commercial attributes.'
        : `Uses ${signalList.format(hybridSignals)} ${hybridSignals.length === 1 ? 'signal' : 'signals'} to rank products.`
    : matchingDescriptions[method];
  const matches = result ? rankMatches(result.matches, method, weights) : [];
  const selected = matches.filter(item => !excluded.has(item.id));
  const forecast = result ? forecastFor(selected, Number(result.product.price)) : null;
  const changed = result && ['name', 'description', 'category', 'price', 'preview'].some(key => result.product[key] !== draft[key]);
  const update = event => {
    const { name, value } = event.currentTarget;
    setDraft(previous => ({ ...previous, [name]: value }));
  };
  function toggle(product) {
    setExcluded(previous => {
      const next = new Set(previous);
      if (next.has(product)) next.delete(product);
      else next.add(product);
      return next;
    });
  }

  return <div className="shell">
    <aside className="sidebar">
      <a className="logo" href="#top" aria-label="LaunchIQ home"><span className="logo-icon"><Layers3 size={21}/></span><span>Launch<span>IQ</span><small>MERCHANDISE INTELLIGENCE</small></span></a>
      <div className="nav-group">
        <div className="nav-label">WORKSPACE</div>
        <a className="nav-link active" href="#top"><Layers3 size={17}/> Launch planner</a>
        <a className="nav-link" href="#comparables"><ScanSearch size={17}/> Comparables</a>
        <a className="nav-link" href="#forecast"><ChartNoAxesCombined size={17}/> Sales forecast</a>
      </div>
      <div className="nav-group secondary-nav">
        <div className="nav-label">RESOURCES</div>
        <a className="nav-link" href="#methodology" onClick={() => { document.getElementById('methodology').open = true; }}><CircleHelp size={17}/> Methodology</a>
        <a className="nav-link" href="#roadmap" onClick={() => { document.getElementById('roadmap').open = true; }}><Target size={17}/> Roadmap</a>
      </div>
      <div className="sidebar-footer"><Cpu size={17}/><div><strong>Local workspace</strong><small>Private, on-device inference</small></div></div>
    </aside>
    <div className="workspace" id="top">
      <header className="topbar">
        <div className="breadcrumb">Workspace <span>/</span> <strong>Launch planner</strong></div>
        <div className={`model-status ${model.state}`} role="status"><i/>{model.state === 'ready' ? 'Local model ready' : model.state === 'loading' ? 'Loading local model' : 'Model unavailable'}</div>
      </header>
      <main>
        <div className="page-intro">
          <div><h1>Launch planner</h1><p>Find comparable styles and build an eight-week sales forecast.</p></div>
          {model.catalogueSize && <div className="catalogue-count"><Box size={16}/> {model.catalogueSize} historical styles</div>}
        </div>
        <div className="dashboard">
          <section className="card onboarding" id="onboarding" aria-labelledby="product-heading">
            <header className="card-head"><span className="section-icon"><Upload size={18}/></span><div><h2 id="product-heading">New product</h2><p>Add a style to compare against the historical catalogue.</p></div></header>
            <form onSubmit={event => { event.preventDefault(); void match(draft); }}>
              <div className="product-inputs">
                <div className="image-field">
                  <label htmlFor="product-image">Product image</label>
                  <input ref={picker} id="product-image" type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={event => { useFile(event.target.files[0]); event.target.value = ''; }} />
                  <button type="button" aria-label="Upload product image" className={`upload-preview ${dragging ? 'dragging' : ''}`}
                    onClick={() => picker.current.click()} onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
                    onDrop={event => { event.preventDefault(); setDragging(false); useFile(event.dataTransfer.files[0]); }}>
                    {draft.preview ? <img src={draft.preview} alt={`${draft.name || 'New product'} preview`}/> : <ImagePlus size={24}/>}
                    <span><ImagePlus size={13}/> {draft.preview ? 'Replace image' : 'Choose image'}</span>
                  </button>
                  <small>PNG, JPEG, WebP · 8 MiB max</small>
                </div>
                <div className="details-fields">
                  <label>Product name<input name="name" value={draft.name} maxLength={100} onChange={update} required/></label>
                  <label>Description<textarea name="description" value={draft.description} maxLength={1000} onChange={update} required/></label>
                  <div className="inline-fields">
                    <label>Category<select name="category" value={draft.category} onChange={update}>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
                    <label>Retail price<div className="price-input"><span>$</span><input name="price" type="number" min=".01" max="100000" step=".01" value={draft.price} onChange={update} required/></div></label>
                  </div>
                </div>
              </div>
              <div className="example-line"><span>Try an example</span>{examples.map(item => <button type="button" key={item.id} className={`example ${item.id === draft.example ? 'chosen' : ''}`} disabled={pending}
                onClick={() => { const next = readExample(item); setDraft(next); if (model.state === 'ready') void match(next); }}>{item.label}</button>)}</div>
              {(error || model.error) && <div className="error" role="alert">{error || model.error}</div>}
              <button className="primary" type="submit" disabled={pending || model.state !== 'ready'}>{pending ? <LoaderCircle className="spin" size={17}/> : <ScanSearch size={17}/>}
                {pending ? 'Analysing product…' : 'Find comparable products'}<ArrowRight className="action-arrow" size={17}/></button>
            </form>
          </section>
          <section className="card matches" id="comparables" aria-labelledby="matches-heading">
            <header className="card-head"><span className="section-icon"><ScanSearch size={18}/></span><div><h2 id="matches-heading">Comparable products</h2>{changed && <p>Draft has changes. Find comparables again to update these results.</p>}</div></header>
            <div className="match-tools">
              <div className="tabs" role="group" aria-label="Ranking method">{methods.map(key => <button key={key} aria-pressed={method === key} className={method === key ? 'selected' : ''} onClick={() => setMethod(key)}>{labels[key]}</button>)}</div>
              <button className="ghost" aria-expanded={weightPanel} onClick={() => setWeightPanel(value => !value)}><SlidersHorizontal size={15}/> Weights</button>
            </div>
            <div className="matching-method" aria-live="polite" aria-atomic="true">
              {usesAI ? <Sparkles size={17} aria-hidden="true"/> : <Funnel size={17} aria-hidden="true"/>}
              <div><h3>{matchingTitle}</h3><p>{matchingDescription}</p></div>
            </div>
            {weightPanel && <div className="weights">
              {Object.keys(defaultWeights).map(key => <label key={key}>{labels[key]}<input aria-label={`${labels[key]} weight`} type="number" min="0" max="100" value={weights[key]} onChange={event => setWeights({ ...weights, [key]: Math.max(0, Math.min(100, Number(event.target.value))) })}/></label>)}
              <button className="ghost" onClick={() => setWeights(defaultWeights)}>Reset</button><small>Hybrid weights are normalised to sum to 1.</small>
            </div>}
            {matches.length > 0 ? <div className="table-wrap"><table>
              <thead><tr><th scope="col">Use</th><th scope="col">Comparable product</th><th scope="col">Retail</th><th scope="col">Visual</th><th scope="col">Semantic</th><th scope="col">Commercial</th><th scope="col">Hybrid</th><th scope="col">8-week sales</th></tr></thead>
              <tbody>{matches.map(item => <tr key={item.id} className={excluded.has(item.id) ? 'excluded' : ''}>
                <td><input type="checkbox" checked={!excluded.has(item.id)} onChange={() => toggle(item.id)} aria-label={`Include ${item.name} in forecast`}/></td>
                <td><div className="item-cell"><ComparablePhoto item={item}/><div title={item.description}><strong>{item.name}</strong><small>{item.id} · {item.department} · {item.category} / {item.subcategory} · {item.colour} · {item.season}</small></div></div></td>
                <td>{usd.format(item.price)}</td>
                {['visual', 'semantic', 'commercial', 'hybrid'].map(key => <td key={key}><span className={method === key ? 'score highlighted' : 'score'}>{item.scores[key].toFixed(3)}</span></td>)}
                <td><div className="sales-cell" title={item.sales.map((units, week) => `W${week + 1}: ${units}`).join(' · ')}><Sparkline sales={item.sales}/><strong>{item.sales.reduce((sum, units) => sum + units, 0)}</strong></div></td>
              </tr>)}</tbody>
            </table></div> : <div className="empty">{pending ? 'Running local CLIP inference…' : 'Run a product match to see the top five comparable styles.'}</div>}
          </section>
          <section className="card forecast" id="forecast" aria-labelledby="forecast-heading">
            <header className="card-head"><span className="section-icon"><BarChart3 size={18}/></span><div><h2 id="forecast-heading">Sales forecast</h2><p>First eight weeks from launch · {selected.length} comparables selected</p></div></header>
            {forecast ? <>
              <div className="metrics"><div><span>Projected unit sales</span><strong>{whole.format(forecast.units)}</strong><small>Units over 8 weeks</small></div><div><span>Projected retail revenue</span><strong>{usd.format(Math.round(forecast.revenue)).replace(/\.00$/, '')}</strong><small>At {usd.format(result.product.price)} retail</small></div></div>
              <div className="chart-header"><strong>Weekly sales</strong><div className="legend"><span><i/> Forecast</span><span><i/> Comparables</span></div></div>
              <Curve forecast={forecast} selected={selected}/>
            </> : <div className="empty forecast-empty">{result ? 'Select at least one comparable to calculate a forecast.' : 'Your forecast will appear after matching a product.'}</div>}
            <div className="forecast-note"><CircleHelp size={14}/> Weighted estimate based on synthetic historical sales.</div>
          </section>
        </div>
        <div className="resources">
          <details className="card" id="methodology"><summary><CircleHelp size={17}/> How matching and forecasting work <ChevronDown size={16}/></summary><div><p><strong>Matching.</strong> Local CLIP generates a 512-dimensional image vector and a 512-dimensional text vector from category, name and description. Visual and semantic similarity use these embeddings to calculate cosine scores from −1 to 1. Rule-based commercial similarity combines a category match (65%) and the ratio of the lower to the higher retail price (35%). Hybrid ranking blends the three scores using the weights above. Scores express similarity and have no probability interpretation.</p><p><strong>Forecasting.</strong> The app aligns synthetic unit sales by weeks since launch and averages each week using the active ranking scores of included comparables. Negative weights are set to zero. If all weights are zero, products are weighted equally. Total projected units multiplied by the submitted retail price gives projected revenue.</p></div></details>
          <details className="card" id="roadmap"><summary><Target size={17}/> Product roadmap <ChevronDown size={16}/></summary><ul><li>Historical backtesting and forecast evaluation</li><li>Learned commercial similarity</li><li>Demand uncertainty and stockout adjustments</li><li>Initial purchase quantity optimisation</li><li>Store allocation and replenishment</li><li>Enterprise merchandise planning integration</li></ul></details>
        </div>
        <footer className="main-footer"><span>LaunchIQ · Merchandise planning workspace</span><span>AI-generated product imagery · Fictional commercial data · <a href="/fashion-photo-credits.txt">Photo credits</a></span></footer>
      </main>
    </div>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
