import { useId } from 'react'
import { cn } from '../utils/cn.js'

const WHEELS = [22, 54, 124, 176]

// слой с рисунком, который повторяется каждые tile пикселей и бесконечно едет влево
function Layer({ tile, height, seconds, className, children }) {
  const id = useId()
  return (
    <div
      className={cn('scene-layer absolute left-0', className)}
      style={{ width: `calc(100% + ${tile}px)`, height, '--tile': `-${tile}px`, animationDuration: seconds + 's' }}
    >
      <svg width="100%" height={height} className="block">
        <pattern id={id} width={tile} height={height} patternUnits="userSpaceOnUse">
          {children}
        </pattern>
        <rect width="100%" height={height} fill={`url(#${id})`} />
      </svg>
    </div>
  )
}

function Truck() {
  return (
    <div className="scene-truck absolute bottom-3.5 left-1/2 -ml-28 h-[84px] w-[216px]">
      <svg viewBox="0 0 216 84" className="scene-body absolute inset-0 overflow-visible">
        <path d="M210 52l120 -8v34l-120 -18z" className="scene-beam" />
        <rect x="6" y="60" width="200" height="8" rx="2" fill="var(--scene-dark)" />
        <rect x="2" y="4" width="146" height="58" rx="5" fill="var(--accent)" />
        <path d="M2 40h146v8H2z" fill="#fff" opacity=".3" />
        <path d="M38 5v56M75 5v56M112 5v56" stroke="#000" opacity=".1" />
        <path d="M154 64V18a6 6 0 0 1 6-6h29a8 8 0 0 1 7.5 5.2L208 42v18a4 4 0 0 1-4 4z" fill="var(--scene-cab)" />
        <path d="M172 20h15a4 4 0 0 1 3.8 2.7L198 40h-26z" fill="var(--scene-glass)" />
        <path d="M172 46h9" stroke="#000" strokeWidth="2" strokeLinecap="round" opacity=".35" />
        <rect x="203" y="49" width="6" height="8" rx="2" fill="#ffd76a" />
      </svg>
      {WHEELS.map((x) => (
        <svg key={x} viewBox="-13 -13 26 26" className="scene-wheel absolute top-[58px] size-[26px]" style={{ left: x }}>
          <circle r="13" fill="var(--scene-dark)" />
          <circle r="7.5" fill="#c9d0db" />
          <path d="M0-7v14M-6-3.5 6 3.5M-6 3.5 6-3.5" stroke="var(--scene-dark)" strokeWidth="1.6" />
          <circle r="2.2" fill="var(--scene-dark)" />
        </svg>
      ))}
    </div>
  )
}

export default function RoadScene({ className }) {
  return (
    <div aria-hidden="true" className={cn('scene pointer-events-none overflow-hidden', className)}>
      <div className="absolute top-8 right-[12%] size-14 max-sm:hidden">
        <div className="scene-halo absolute -inset-5 rounded-full" />
        <div className="scene-sun absolute inset-0 rounded-full" />
      </div>
      <Layer tile={900} height={90} seconds={90} className="top-4">
        <g fill="var(--scene-cloud)">
          <path d="M90 50a14 14 0 0 1 4-27 22 22 0 0 1 41-5 17 17 0 0 1 23 32z" />
          <path d="M560 78a11 11 0 0 1 3-21 17 17 0 0 1 32-4 13 13 0 0 1 18 25z" />
        </g>
      </Layer>
      <Layer tile={800} height={110} seconds={64} className="bottom-9">
        <path d="M0 70C90 70 130 18 220 18S350 78 430 78 560 34 640 34 740 70 800 70V110H0z" fill="var(--scene-far)" />
      </Layer>
      <Layer tile={600} height={64} seconds={15} className="bottom-9">
        <g fill="var(--scene-near)">
          <path d="M0 54C100 44 200 60 300 52S500 46 600 54V64H0z" />
          <path d="M60 56V46H44L64 10l20 36H68v10zM112 56V48H99l17-28 17 28h-13v8zM392 56V46h-16l20-34 20 34h-16v10z" />
          <path d="M238 56V40a15 15 0 1 1 6 0v16zM506 56V42a13 13 0 1 1 6 0v14z" />
        </g>
      </Layer>
      <div className="absolute inset-x-0 bottom-0 h-9 bg-(--scene-road)" />
      <Layer tile={80} height={3} seconds={1} className="bottom-2">
        <rect width="44" height="3" rx="1.5" fill="var(--scene-dash)" />
      </Layer>
      <Truck />
    </div>
  )
}
