import React, { useState, useEffect } from 'react';
import { VOXEL_STATIONS } from './VoxelSpline';
import { Volume2, VolumeX, FileText, Compass, Sparkles, Eye, Map, HelpCircle, X } from 'lucide-react';

interface MinecraftHUDProps {
  progress: number;
  activeStationId: string | null;
  soundEnabled: boolean;
  viewPerspective: 'third' | 'first';
  onToggleSound: () => void;
  onTogglePerspective: () => void;
  onResetView?: () => void;
  onFastTravel: (stationId: string) => void;
  onOpenQuickResume: () => void;
  onOpenModal: (id: string) => void;
  onTouchKey?: (key: 'forward' | 'backward' | 'left' | 'right' | 'jump' | 'crouch' | 'sit', pressed: boolean) => void;
  onZoom?: (delta: number) => void;
}

export const MinecraftHUD: React.FC<MinecraftHUDProps> = ({
  progress,
  activeStationId,
  soundEnabled,
  viewPerspective,
  onToggleSound,
  onTogglePerspective,
  onResetView,
  onFastTravel,
  onOpenQuickResume,
  onOpenModal,
  onTouchKey,
  onZoom
}) => {
  const [showWorldMap, setShowWorldMap] = useState(false);
  const [showControlsGuide, setShowControlsGuide] = useState(true);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    typeof window !== 'undefined' && (window.innerWidth <= 1024 || 'ontouchstart' in window)
  );
  const [isPortrait, setIsPortrait] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth <= 1024 && window.innerHeight > window.innerWidth
  );

  useEffect(() => {
    const onResize = () => {
      setIsMobileOrTablet(window.innerWidth <= 1024 || 'ontouchstart' in window);
      setIsPortrait(window.innerWidth <= 1024 && window.innerHeight > window.innerWidth);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  // Auto-fade controls guide after 9 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowControlsGuide(false);
    }, 9000);
    return () => clearTimeout(timer);
  }, []);

  const currentStationIndex = Math.min(
    VOXEL_STATIONS.length - 1,
    Math.max(
      0,
      VOXEL_STATIONS.findIndex((st) => Math.abs(st.progress - progress) < 0.1)
    )
  );

  const activeStation =
    VOXEL_STATIONS.find((st) => st.id === activeStationId) ||
    VOXEL_STATIONS[currentStationIndex === -1 ? 0 : currentStationIndex];

  return (
    <>
      {/* 1. Top HUD Header & Controls */}
      <header
        style={{
          position: 'fixed',
          top: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'calc(100% - 32px)',
          maxWidth: '1280px',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}
      >
        {/* Brand */}
        <div style={{ position: 'relative' }}>
          <div
            className="mc-panel"
            style={{
              padding: '8px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                background: 'var(--mc-grass)',
                borderTop: '2px solid #86b84c',
                borderLeft: '2px solid #86b84c',
                borderRight: '2px solid #3b611e',
                borderBottom: '2px solid #3b611e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '13px',
                color: '#ffffff'
              }}
            >
              JP
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '15px', color: '#ffffff', lineHeight: 1.1 }}>
                JENIL.DEV
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', color: 'var(--mc-emerald)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Sparkles size={11} /> Minecraft Open World
              </div>
            </div>
          </div>
        </div>

        {/* Fast Travel World Stations */}
        <nav
          className="mc-panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 10px',
            overflowX: 'auto'
          }}
        >
          {VOXEL_STATIONS.map((st) => {
            const isActive = activeStation.id === st.id;
            return (
              <button
                key={st.id}
                onClick={() => onFastTravel(st.id)}
                className={`mc-button ${isActive ? 'mc-button-primary' : ''}`}
                style={{
                  fontSize: '12px',
                  padding: '6px 12px',
                  whiteSpace: 'nowrap'
                }}
                title={`Fast Travel to ${st.title}`}
              >
                {st.title.split(' ')[0]}
              </button>
            );
          })}
        </nav>

        {/* Mode Toggles & Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* World Map Button */}
          <button
            className={`mc-button ${showWorldMap ? 'mc-button-primary' : ''}`}
            onClick={() => setShowWorldMap((prev) => !prev)}
            style={{ padding: '8px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
            title="Open World Map & Fast Travel"
          >
            <Map size={14} /> Map
          </button>

          {/* Perspective Toggle: 3rd Person / 1st Person */}
          <button
            className="mc-button"
            onClick={onTogglePerspective}
            style={{ padding: '8px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
            title="Toggle Perspective (1st / 3rd Person)"
          >
            <Eye size={14} /> {viewPerspective === 'third' ? '3rd' : '1st'}
          </button>
          {onResetView && (
            <button
              className="mc-button"
              onClick={onResetView}
              title="Reset Camera & View"
              style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}
            >
              ↺
            </button>
          )}

          {/* Help Controls Guide Toggle */}
          <button
            className="mc-button"
            onClick={() => setShowControlsGuide((prev) => !prev)}
            style={{ padding: '8px 12px' }}
            title="Show Controls Guide"
          >
            <HelpCircle size={15} />
          </button>

          {/* Sound Toggle */}
          <button
            className="mc-button"
            onClick={onToggleSound}
            style={{ padding: '8px 12px' }}
            title={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {/* Quick Resume Modal */}
          <button
            className="mc-button mc-button-primary"
            onClick={onOpenQuickResume}
            style={{ padding: '8px 16px' }}
          >
            <FileText size={14} /> Resume
          </button>
        </div>
      </header>

      {/* 2. Interactive Proximity Prompt */}
      {activeStationId && (
        <div
          style={{
            position: 'fixed',
            bottom: '92px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 95
          }}
          className="animate-voxel-float"
        >
          <button
            className="mc-button mc-button-primary"
            onClick={() => onOpenModal(activeStationId)}
            style={{
              padding: '12px 24px',
              fontSize: '15px',
              boxShadow: '0 6px 0 #1e1e1e'
            }}
          >
            <Compass size={16} /> [E] Explore {activeStation.title}
          </button>
        </div>
      )}

      {/* 3. Controls Legend Overlay (Floating Card) */}
      {showControlsGuide && (
        <div
          className="mc-panel"
          style={{
            position: 'fixed',
            top: '84px',
            left: '20px',
            zIndex: 95,
            padding: '14px 18px',
            width: '280px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '10px', paddingBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
            <span style={{ fontWeight: 800, fontSize: '13px', color: 'var(--mc-gold)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              🎮 OPEN WORLD CONTROLS
            </span>
            <button
              onClick={() => setShowControlsGuide(false)}
              aria-label="Close controls"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '4px',
                color: '#cbd5e1',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px',
                flexShrink: 0
              }}
            >
              <X size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
              <span style={{ color: '#ffffff' }}>W A S D</span>
              <span style={{ color: '#9ca3af' }}>Move in 3D</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
              <span style={{ color: '#ffffff' }}>Mouse Drag</span>
              <span style={{ color: '#9ca3af' }}>360° Orbit Look</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
              <span style={{ color: '#ffffff' }}>SPACE</span>
              <span style={{ color: '#9ca3af' }}>Jump (Gravity)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
              <span style={{ color: '#ffffff' }}>CTRL</span>
              <span style={{ color: '#9ca3af' }}>Sprint (5.6 m/s)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
              <span style={{ color: '#ffffff' }}>SHIFT</span>
              <span style={{ color: '#9ca3af' }}>Sneak / Crouch</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
              <span style={{ color: '#ffffff' }}>E</span>
              <span style={{ color: '#9ca3af' }}>Interact / Inspect</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
              <span style={{ color: '#ffffff' }}>Water Entry</span>
              <span style={{ color: '#9ca3af' }}>Swimming Mode</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. Interactive World Map Modal */}
      {showWorldMap && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.72)',
            zIndex: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
          onClick={() => setShowWorldMap(false)}
        >
          <div
            className="mc-panel"
            style={{
              width: '100%',
              maxWidth: '680px',
              padding: '24px',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                  🗺️ World Map & Fast Travel
                </h3>
                <p style={{ fontSize: '12px', color: '#9ca3af', margin: '4px 0 0 0' }}>
                  Click any landmark to fast travel your character there.
                </p>
              </div>
              <button className="mc-button" onClick={() => setShowWorldMap(false)} style={{ padding: '6px 10px' }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
              {VOXEL_STATIONS.map((st) => (
                <div
                  key={st.id}
                  onClick={() => {
                    onFastTravel(st.id);
                    setShowWorldMap(false);
                  }}
                  className="mc-panel"
                  style={{
                    padding: '12px',
                    cursor: 'pointer',
                    background: activeStation.id === st.id ? 'rgba(77, 124, 15, 0.3)' : 'rgba(0,0,0,0.3)',
                    border: activeStation.id === st.id ? '2px solid var(--mc-grass)' : '2px solid #555555'
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '14px', color: '#ffffff' }}>{st.title}</div>
                  <div style={{ fontSize: '11px', color: 'var(--mc-gold)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
                    {st.district}
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#9ca3af', marginTop: '4px' }}>
                    {st.tag}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Portrait Warning + Quick Resume Button */}
      {isPortrait && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.95)',
            zIndex: 200,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            padding: '24px',
            textAlign: 'center',
            pointerEvents: 'auto'
          }}
        >
          <div style={{ fontSize: '40px' }}>📱↻</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>
            ROTATE TO LANDSCAPE
          </div>
          <div style={{ fontSize: '13px', color: '#94a3b8', maxWidth: '280px' }}>
            Please rotate your phone horizontally to explore the 3D Minecraft Open World.
          </div>
          <button
            className="mc-button mc-button-primary"
            onClick={async () => {
              try {
                if (!document.fullscreenElement) {
                  await document.documentElement.requestFullscreen();
                }
                await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> })?.lock?.('landscape');
              } catch {
                // Orientation lock not supported on this browser
              }
            }}
            style={{ fontSize: '13px', padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            ⛶ Switch to Landscape
          </button>
        </div>
      )}

      {/* Minecraft PE Touch Controls (Mobile & Tablet) */}
      {isMobileOrTablet && onTouchKey && (
        <>
          {/* Bottom-Left D-Pad */}
          <div
            style={{
              position: 'fixed',
              bottom: '64px',
              left: '16px',
              width: '132px',
              height: '132px',
              pointerEvents: 'auto',
              zIndex: 95,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gridTemplateRows: 'repeat(3, 1fr)',
              gap: '4px',
              userSelect: 'none',
              touchAction: 'none'
            }}
          >
            <div />
            <button
              className="mc-button"
              style={{ padding: 0, fontSize: '16px', opacity: 0.85 }}
              onTouchStart={() => onTouchKey('forward', true)}
              onTouchEnd={() => onTouchKey('forward', false)}
              onTouchCancel={() => onTouchKey('forward', false)}
            >▲</button>
            <div />
            <button
              className="mc-button"
              style={{ padding: 0, fontSize: '16px', opacity: 0.85 }}
              onTouchStart={() => onTouchKey('left', true)}
              onTouchEnd={() => onTouchKey('left', false)}
              onTouchCancel={() => onTouchKey('left', false)}
            >◀</button>
            <div style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.15)' }} />
            <button
              className="mc-button"
              style={{ padding: 0, fontSize: '16px', opacity: 0.85 }}
              onTouchStart={() => onTouchKey('right', true)}
              onTouchEnd={() => onTouchKey('right', false)}
              onTouchCancel={() => onTouchKey('right', false)}
            >▶</button>
            <div />
            <button
              className="mc-button"
              style={{ padding: 0, fontSize: '16px', opacity: 0.85 }}
              onTouchStart={() => onTouchKey('backward', true)}
              onTouchEnd={() => onTouchKey('backward', false)}
              onTouchCancel={() => onTouchKey('backward', false)}
            >▼</button>
            <div />
          </div>

          {/* Bottom-Right Action & Zoom Buttons */}
          <div
            style={{
              position: 'fixed',
              bottom: '64px',
              right: '16px',
              pointerEvents: 'auto',
              zIndex: 95,
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              alignItems: 'flex-end',
              userSelect: 'none',
              touchAction: 'none'
            }}
          >
            {isMobileOrTablet && (
              <button
                className="mc-button"
                title="Fullscreen & Landscape"
                onClick={async () => {
                  try {
                    if (!document.fullscreenElement) {
                      await document.documentElement.requestFullscreen();
                    }
                    await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> })?.lock?.('landscape');
                  } catch {
                    // Orientation lock / fullscreen not supported on this browser
                  }
                }}
                style={{ fontSize: '12px', padding: '4px 8px' }}
              >
                ⛶
              </button>
            )}
            <button
              className="mc-button mc-button-primary"
              style={{ width: '72px', height: '50px', fontSize: '12px', fontWeight: 700, opacity: 0.9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onTouchStart={() => onTouchKey('jump', true)}
              onTouchEnd={() => onTouchKey('jump', false)}
              onTouchCancel={() => onTouchKey('jump', false)}
            >JUMP</button>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                className="mc-button"
                style={{ width: '64px', height: '40px', fontSize: '11px', opacity: 0.88, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onTouchStart={() => onTouchKey('crouch', true)}
                onTouchEnd={() => onTouchKey('crouch', false)}
                onTouchCancel={() => onTouchKey('crouch', false)}
              >SNEAK</button>
              <button
                className="mc-button"
                style={{ width: '52px', height: '40px', fontSize: '11px', opacity: 0.88, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onTouchStart={() => onTouchKey('sit', true)}
              >SIT</button>
            </div>
          </div>
        </>
      )}

      {/* 5. Bottom Hotbar Progress Tracker */}
      <footer
        className="mc-panel"
        style={{
          position: 'fixed',
          bottom: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'calc(100% - 32px)',
          maxWidth: '820px',
          padding: '8px 18px',
          zIndex: 90,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px'
        }}
      >
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--mc-gold)' }}>
          {activeStation.tag}
        </span>

        {/* Hotbar Progress Track */}
        <div style={{ position: 'relative', flex: 1, height: '8px', background: '#222222', border: '1px solid #555555' }}>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              height: '100%',
              width: `${Math.min(100, Math.max(0, progress * 100))}%`,
              background: 'var(--mc-emerald)',
              boxShadow: 'inset 0 1px 0 #86e49c'
            }}
          />
        </div>

        {/* Movement Controls Help Hint */}
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#d1d5db', display: 'flex', gap: '8px' }}>
          <span><b style={{ color: '#fef08a' }}>WASD</b> Move</span>
          <span><b style={{ color: '#fef08a' }}>Space</b> Jump</span>
          <span><b style={{ color: '#fef08a' }}>Shift</b> Crouch</span>
          <span><b style={{ color: '#fef08a' }}>Ctrl</b> Sprint</span>
        </div>
      </footer>
    </>
  );
};
