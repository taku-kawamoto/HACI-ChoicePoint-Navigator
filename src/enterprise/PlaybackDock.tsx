import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import './playback.css';

type Props = {
  lang: Language;
  tour?: boolean;
  index: number;
  titles: string[];
  playing: boolean;
  duration: number;
  onSpeed: (duration: number) => void;
  onJump: (index: number) => void;
  onPause: () => void;
  onPlay: () => void;
  onAdvance: () => void;
  onLocate?: () => void;
  retryTarget?: boolean;
};

// A new scene or speed mounts a fresh clock. A pause keeps the unrounded remainder.
function SceneClock({ lang, playing, duration, index, titles, onAdvance }: Props) {
  const t = translation(lang);
  const total = (titles.length - 1) * duration / 1000;
  const ended = index === titles.length - 1;
  const remaining = useRef(ended ? 0 : duration);
  const [seconds, setSeconds] = useState(Math.ceil(remaining.current / 1000));
  const advance = useRef(onAdvance);
  useLayoutEffect(() => { advance.current = onAdvance; }, [onAdvance]);
  useLayoutEffect(() => {
    if (!playing || ended) return;
    const deadline = performance.now() + remaining.current;
    const tick = () => setSeconds(Math.ceil(Math.max(0, deadline - performance.now()) / 1000));
    const pulse = window.setInterval(tick, 200);
    const timer = window.setTimeout(() => {
      advance.current();
    }, remaining.current);
    return () => {
      clearInterval(pulse);
      clearTimeout(timer);
      remaining.current = Math.max(0, deadline - performance.now());
      setSeconds(Math.ceil(remaining.current / 1000));
    };
  }, [playing, ended]);
  const unit = t('秒', 's');
  const countdown = playing ? t('次へ ', 'Next in ') : t('停止中 · ', 'Paused · ');
  const position = ended ? total : (index + 1) * duration / 1000 - seconds;
  return <div className="playback-time" aria-live="off">
    <strong data-testid="pb-countdown" data-seconds={seconds}>
      {ended ? t('終了', 'Complete') : countdown + seconds + unit}
    </strong>
    <span data-testid="pb-duration" aria-label={t('再生位置／全体の所要時間', 'Playback position / total duration')}>
      {position}{unit} / {total}{unit}
    </span>
  </div>;
}

export function PlaybackSurface({children}: {children: ReactNode}) {
  return <div className="playback-scroll" data-playback-scroll>{children}</div>;
}

export function PlaybackDock(props: Props) {
  const {lang, tour, index, titles, playing, duration, onJump, onPause, onPlay, onSpeed} = props;
  const t = translation(lang);
  const id = tour ? 'pb-tour-' : 'pb-';
  const last = index === titles.length - 1;
  const play = playing ? t('一時停止', 'Pause') : t('再生', 'Play');
  const locate = props.retryTarget
    ? t('対象を再確認', 'Retry target') : t('確認する箇所へ移動', 'Go to the relevant section');
  return <nav className="playback-dock" data-testid="pb-playback-dock"
    aria-label={t('再生と場面の操作', 'Playback and scene controls')}>
    <div className="playback-inner">
      <div className="playback-settings">
        <select data-testid={id + (tour ? 'menu' : 'jump')} aria-label={t('場面を選ぶ', 'Jump to a demo scene')}
          value={index} onFocus={onPause} onChange={event => onJump(Number(event.target.value))}>
          {titles.map((title, i) => <option value={i} key={i}>{i + 1} · {title}</option>)}
        </select>
        <select data-testid={id+'speed'} aria-label={t('1場面の表示時間', 'Time per scene')}
          value={duration} onChange={event => onSpeed(Number(event.target.value))}>
          {(tour ? [7000,10000,15000] : [7000,12000,20000]).map(ms => <option key={ms} value={ms}>{ms/1000}{t('秒','s')}</option>)}
        </select>
        {props.onLocate && <button type="button" className="playback-locate" data-testid="pb-locate"
          aria-label={locate} title={locate} onClick={props.onLocate}><span aria-hidden="true">◎</span>
          <b>{props.retryTarget ? t('再確認','Retry') : t('注目箇所','Locate')}</b></button>}
      </div>
      <SceneClock key={index + '/' + duration} {...props} />
      <div className="playback-buttons">
        <button data-testid={id+'back'} type="button" disabled={!index} aria-label={t('前へ','Back')}
          onClick={() => onJump(index - 1)}><span aria-hidden="true">‹</span><b>{t('前へ', 'Back')}</b></button>
        <button className="playback-toggle" data-testid={id+(tour ? last ? 'replay' : 'play' : 'pause')} type="button"
          aria-pressed={last ? undefined : playing} aria-label={last ? t('最初から見る','Replay') : play}
          onClick={playing && !last ? onPause : onPlay}>
          <span aria-hidden="true">{last ? '↻' : playing ? 'Ⅱ' : '▶'}</span>
          <b>{last ? t('再実演','Replay') : play}</b></button>
        <button data-testid={id+'next'} type="button" disabled={last} aria-label={t('次へ','Next')}
          onClick={() => onJump(index + 1)}><b>{t('次へ','Next')}</b><span aria-hidden="true">›</span></button>
      </div>
    </div>
  </nav>;
}
