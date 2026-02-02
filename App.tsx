
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { 
  Trophy, User, Zap, Activity, Timer, ChevronRight, ChevronDown, 
  CheckCircle2, PlusCircle, Sword, Shield, Wand2, Ghost, Lock, AlertTriangle,
  Droplets, Clock, Music, Bell, BellOff, X, Trash2, Volume2, Flame, History, Calendar,
  Eye, EyeOff, ShieldAlert
} from 'lucide-react';
import { GameState, TabType, PlayerClass, Quest, Alarm, DailyLog } from './types';
import { INITIAL_STATE, getRankFromLevel, PUSHUP_VARIATIONS, BOSS_LIST } from './constants';

const PING_SFX = "https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3";
const SUCCESS_SFX = "https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3";
const DEFAULT_ALARM_SFX = "https://assets.mixkit.co/active_storage/sfx/950/950-preview.mp3";
// Silent base64 audio to keep the media session alive
const SILENT_AUDIO = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

const SteamEffect: React.FC = () => {
  return (
    <div className="animate-steam">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="steam-particle" style={{ '--left': `${i * 20 + 10}%`, '--delay': `${i * 0.4}s` } as any} />
      ))}
    </div>
  );
};

const ManaPot: React.FC<{ current: number; goal: number; onAdd: (amt: number) => void; isComplete: boolean }> = ({ current, goal, onAdd, isComplete }) => {
  const percentage = Math.min(100, (current / goal) * 100);
  return (
    <div className="bg-glass border-2 border-[#00d4ff]/30 rounded-3xl p-6 shadow-glow-blue pot-container relative overflow-hidden">
      <h2 className="text-xl font-orbitron font-bold tracking-widest text-[#00d4ff] text-center italic mb-6 uppercase flex items-center justify-center gap-2">
        <Droplets size={20} /> Mana Saturation
      </h2>
      <div className="relative mx-auto w-32 h-48 mb-8 flex items-end justify-center">
        <div className="absolute inset-0 border-4 border-gray-800 rounded-b-[40px] rounded-t-[10px] bg-black/40 overflow-hidden shadow-inner">
          <div 
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#00d4ff] to-[#00a2ff] transition-all duration-1000 ease-out shadow-[0_0_20px_rgba(0,212,255,0.5)]" 
            style={{ height: `${percentage}%` }}
          >
            <div className="absolute top-0 left-0 w-[200%] h-8 -translate-y-full opacity-80 animate-wave">
              <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="w-full h-full fill-[#00d4ff]">
                <path d="M0,50 C150,100 350,0 500,50 C650,100 850,0 1000,50 L1000,100 L0,100 Z" />
              </svg>
            </div>
          </div>
        </div>
        <div className="absolute bottom-4 w-16 h-16 bg-blue-400/20 blur-2xl rounded-full" />
      </div>
      
      <div className="text-center mb-6">
        <span className="text-2xl font-orbitron font-black text-white italic">{current}</span>
        <span className="text-gray-500 font-bold ml-1">/ {goal} ml</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[250, 500, 750].map(amt => (
          <button 
            key={amt} 
            onClick={() => onAdd(amt)} 
            disabled={isComplete} 
            className={`py-3 bg-black border border-[#00d4ff]/40 text-[#00d4ff] text-[10px] font-black rounded-xl uppercase active:scale-95 transition-all shadow-glow-blue/10 ${isComplete ? 'opacity-20 cursor-not-allowed' : 'hover:bg-[#00d4ff]/10 hover:border-[#00d4ff]'}`}
          >
            +{amt}ml
          </button>
        ))}
      </div>
    </div>
  );
};

const ExerciseHUD: React.FC<{
  activeQuest: Quest;
  onRep: () => void;
  progress: number;
  goal: number;
  userLevel: number;
  currentVariation: string;
  onVariationChange: (id: string) => void;
  penaltyActive: boolean;
  isBossDay: boolean;
  intensity: number;
}> = ({ activeQuest, onRep, progress, goal, userLevel, currentVariation, onVariationChange, penaltyActive, isBossDay, intensity }) => {
  const [autoCount, setAutoCount] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [timerProgress, setTimerProgress] = useState(0);
  const [showSelector, setShowSelector] = useState(false);

  const isCompleted = progress >= goal;
  const paceMs = activeQuest.type === 'BOXING' ? 1500 : 3000;

  useEffect(() => {
    let interval: number;
    let progressInterval: number;

    if (autoCount && !isCompleted) {
      interval = window.setInterval(() => {
        onRep();
        setPulse(true);
        new Audio(PING_SFX).play().catch(() => {});
        setTimeout(() => setPulse(false), 300);
        setTimerProgress(0); 
      }, paceMs);

      const stepMs = 100;
      progressInterval = window.setInterval(() => {
        setTimerProgress(prev => Math.min(100, prev + (100 / (paceMs / stepMs)))); 
      }, stepMs);
    } else {
      setTimerProgress(0);
      setAutoCount(false);
    }

    return () => {
      clearInterval(interval);
      clearInterval(progressInterval);
    };
  }, [autoCount, isCompleted, onRep, paceMs]);

  const toggleAuto = () => setAutoCount(!autoCount);

  return (
    <div className={`bg-glass border-2 rounded-3xl p-6 relative overflow-hidden transition-all duration-500 shadow-[0_0_40px_rgba(0,0,0,0.5)] ${penaltyActive ? 'border-red-600 shadow-glow-red' : intensity > 1 ? 'border-red-900/60' : 'border-blue-900/40'}`}>
      {intensity > 1 && !penaltyActive && <SteamEffect />}
      
      <div className="flex justify-between items-start mb-6">
        <div className="text-left">
          <span className={`text-[10px] font-black uppercase tracking-[0.4em] italic mb-1 block ${penaltyActive ? 'text-red-500' : isBossDay ? 'text-yellow-500' : 'text-blue-500'}`}>
            {penaltyActive ? "System Penalty" : isBossDay ? "BOSS QUEST" : "Hunter Protocol"}
          </span>
          {activeQuest.type === 'PUSHUPS' ? (
            <button onClick={() => setShowSelector(!showSelector)} className="flex items-center gap-2 bg-blue-950/40 border border-blue-500/30 px-3 py-1 rounded text-white font-orbitron text-xs font-black uppercase">
              {PUSHUP_VARIATIONS.find(v => v.id === currentVariation)?.name} <ChevronDown size={14} />
            </button>
          ) : (
            <h2 className={`text-2xl font-orbitron font-black text-white italic uppercase tracking-tighter ${isBossDay ? 'text-glow-red' : ''}`}>{activeQuest.title}</h2>
          )}
        </div>
        <button onClick={toggleAuto} className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[9px] font-black uppercase transition-all ${autoCount ? 'bg-blue-600 border-blue-400 text-white shadow-glow-blue' : 'bg-gray-900 border-gray-800 text-gray-500'}`}>
          {autoCount ? <Timer size={12} className="animate-spin" /> : <Activity size={12} />}
          {autoCount ? 'Auto: ON' : 'Auto: OFF'}
        </button>
      </div>

      <div className="flex justify-center mb-8 relative">
        <div className={`w-40 h-40 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-300 relative ${pulse ? 'scale-105 border-blue-400 shadow-glow-blue' : isBossDay ? 'border-red-600 shadow-glow-red' : 'border-blue-900/30'}`}>
          <span className="text-5xl font-orbitron font-black text-white italic text-glow-blue relative z-10">{progress}</span>
          <span className="text-[10px] font-bold text-gray-700 uppercase tracking-widest mt-1 relative z-10">of {goal}</span>
        </div>
      </div>

      <button disabled={isCompleted} onClick={() => { onRep(); setPulse(true); setTimeout(() => setPulse(false), 200); new Audio(PING_SFX).play().catch(() => {}); }} className={`w-full py-5 rounded-2xl font-orbitron font-black text-xl uppercase transition-all active:scale-95 ${isCompleted ? 'bg-gray-900 text-gray-700 border-gray-800' : isBossDay ? 'bg-gradient-to-r from-red-800 to-red-600 border-2 border-red-400 shadow-glow-red' : 'bg-gradient-to-r from-blue-700 to-blue-600 text-white border-2 border-blue-400 shadow-glow-blue'}`}>
        {isCompleted ? 'Mission Complete' : 'Log Effort'}
      </button>

      {showSelector && (
        <div className="absolute top-16 left-6 right-6 bg-black border-2 border-blue-900/80 rounded-xl overflow-hidden shadow-2xl z-50">
          {PUSHUP_VARIATIONS.map(v => (
            <button key={v.id} disabled={userLevel < v.reqLevel} onClick={() => { onVariationChange(v.id); setShowSelector(false); }} className={`w-full text-left p-4 border-b border-gray-900 last:border-0 text-[10px] font-black uppercase tracking-widest ${userLevel < v.reqLevel ? 'opacity-30' : 'hover:bg-blue-900/20'}`}>
              {v.name} {userLevel < v.reqLevel ? `(LVL ${v.reqLevel} REQ)` : `(${v.xpMultiplier}x XP)`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem('ShadowMonarch_Profile');
    const today = new Date().toISOString().split('T')[0];
    if (saved) {
      const parsed: GameState = JSON.parse(saved);
      if (parsed.lastLogin !== today && parsed.awakened) {
        let nIntensity = parsed.intensityMultiplier || 1.0;
        let nStreaks = { ...parsed.completionStreaks };
        const mainQIds = ['q1', 'q7', 'q2', 'q4', 'q8'];
        const completedQuests = parsed.quests.filter(q => q.completed).map(q => q.id);
        const doneAllYesterday = mainQIds.every(id => completedQuests.includes(id));
        const yesterdayDate = parsed.lastLogin;
        const yesterdayLog: DailyLog = {
          date: yesterdayDate,
          completedQuestIds: completedQuests,
          allDone: doneAllYesterday
        };
        const updatedLogs = { ...parsed.dailyLogs, [yesterdayDate]: yesterdayLog };
        let currentStreak = parsed.currentStreak || 0;
        let bestStreak = parsed.bestStreak || 0;
        if (doneAllYesterday) {
          currentStreak += 1;
          if (currentStreak > bestStreak) bestStreak = currentStreak;
          nStreaks.ALL = (nStreaks.ALL || 0) + 1;
          if (nStreaks.ALL >= 2) { nIntensity += 0.05; nStreaks.ALL = 0; }
        } else {
          currentStreak = 0;
          nStreaks.ALL = 0;
        }
        const missedAny = mainQIds.some(id => !parsed.quests.find(q => q.id === id)?.completed);
        const isPenalty = missedAny && parsed.awakened;
        return {
          ...parsed,
          lastLogin: today,
          currentStreak,
          bestStreak,
          dailyLogs: updatedLogs,
          hydrationCurrent: 0,
          hydrationGoalReachedToday: false,
          penaltyActive: isPenalty,
          intensityMultiplier: nIntensity,
          completionStreaks: nStreaks,
          totalDaysActive: (parsed.totalDaysActive || 1) + 1,
          exerciseProgress: { PUSHUPS: 0, SQUATS: 0, SITUPS: 0, PULLUPS: 0, BOXING: 0, L_SIT: 0, PLANK: 0 },
          quests: isPenalty ? [
              { id: 'p1', title: 'Penalty Protocol', description: 'Survive. Hold Plank for 180s.', xpReward: 0, completed: false, category: 'PENALTY', type: 'PLANK', goal: 180, unit: 'seconds' },
              ...parsed.quests.map(q => ({ ...q, completed: false }))
          ] : parsed.quests.map(q => ({ ...q, completed: false })),
        };
      }
      return parsed;
    }
    return INITIAL_STATE;
  });

  const [activeTab, setActiveTab] = useState<TabType>('QUESTS');
  const [systemMessage, setSystemMessage] = useState<string | null>(null);
  const [levelUpCinematic, setLevelUpCinematic] = useState(false);
  const [selectedQuestType, setSelectedQuestType] = useState<string>('PUSHUPS');
  const [onboarding, setOnboarding] = useState(1);
  
  // Alarm states
  const [isAlarmRinging, setIsAlarmRinging] = useState(false);
  const [activeAlarmId, setActiveAlarmId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const heartbeatRef = useRef<HTMLAudioElement | null>(null);
  const [newAlarmTime, setNewAlarmTime] = useState("");
  const [isVigilActive, setIsVigilActive] = useState(false);
  const wakeLockRef = useRef<any>(null);

  useEffect(() => {
    localStorage.setItem('ShadowMonarch_Profile', JSON.stringify(gameState));
  }, [gameState]);

  // Vigil Monitoring Logic (Wake Lock & Audio Heartbeat)
  useEffect(() => {
    const manageVigil = async () => {
      if (isVigilActive) {
        // 1. Wake Lock
        if ('wakeLock' in navigator) {
          try {
            wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
            notify("[SYSTEM: SCREEN WAKE LOCK ACQUIRED]");
          } catch (err) {
            console.error(`${err.name}, ${err.message}`);
          }
        }
        // 2. Heartbeat (keep audio session active)
        if (!heartbeatRef.current) {
          heartbeatRef.current = new Audio(SILENT_AUDIO);
          heartbeatRef.current.loop = true;
        }
        heartbeatRef.current.play().catch(e => console.warn("Heartbeat blocked, interaction required."));
      } else {
        // 1. Release Lock
        if (wakeLockRef.current) {
          await wakeLockRef.current.release();
          wakeLockRef.current = null;
        }
        // 2. Stop Heartbeat
        if (heartbeatRef.current) {
          heartbeatRef.current.pause();
        }
      }
    };
    manageVigil();
    return () => {
      if (wakeLockRef.current) wakeLockRef.current.release();
    };
  }, [isVigilActive]);

  // Alarm Check Logic
  useEffect(() => {
    const alarmInterval = setInterval(() => {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const currentHHMM = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
      const currentFullTime = `${todayStr} ${currentHHMM}`;
      
      gameState.alarms.forEach(alarm => {
        if (alarm.enabled && alarm.time === currentHHMM && !isAlarmRinging && alarm.lastTriggered !== currentFullTime) {
          setIsAlarmRinging(true);
          setActiveAlarmId(alarm.id);
        }
      });
    }, 1000);
    return () => clearInterval(alarmInterval);
  }, [gameState.alarms, isAlarmRinging]);

  // Play Ringtone
  useEffect(() => {
    if (isAlarmRinging) {
      const ringtoneUrl = gameState.ringtoneDataUrl || DEFAULT_ALARM_SFX;
      if (audioRef.current && audioRef.current.src !== ringtoneUrl) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (!audioRef.current) {
        audioRef.current = new Audio(ringtoneUrl);
        audioRef.current.loop = true;
      }
      audioRef.current.play().catch(e => {
        console.error("Alarm playback blocked - user must interact with app first", e);
      });
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }
  }, [isAlarmRinging, gameState.ringtoneDataUrl]);

  const stopAlarm = () => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const hhmm = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    const triggerStamp = `${todayStr} ${hhmm}`;
    setGameState(p => ({
      ...p,
      alarms: p.alarms.map(a => a.id === activeAlarmId ? { ...a, lastTriggered: triggerStamp } : a)
    }));
    setIsAlarmRinging(false);
    setActiveAlarmId(null);
  };

  const addAlarm = () => {
    if (!newAlarmTime) return;
    const alarm: Alarm = { id: Date.now().toString(), time: newAlarmTime, enabled: true, label: 'Hunter Awakening' };
    setGameState(p => ({ ...p, alarms: [...p.alarms, alarm] }));
    setNewAlarmTime("");
    notify("[SYSTEM: AWAKENING TIMER SET]");
  };

  const removeAlarm = (id: string) => setGameState(p => ({ ...p, alarms: p.alarms.filter(a => a.id !== id) }));

  const toggleAlarm = (id: string) => {
    setGameState(p => ({
      ...p,
      alarms: p.alarms.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a)
    }));
  };

  const handleRingtoneUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setGameState(p => ({ ...p, ringtoneDataUrl: dataUrl }));
        notify("[SYSTEM: MONARCH RINGTONE UPDATED]");
      };
      reader.readAsDataURL(file);
    }
  };

  const isBossDay = useMemo(() => (gameState.totalDaysActive || 1) % 7 === 0, [gameState.totalDaysActive]);
  const notify = (msg: string) => { setSystemMessage(msg); setTimeout(() => setSystemMessage(null), 4000); };

  const currentGoals = useMemo(() => {
    const v = PUSHUP_VARIATIONS.find(x => x.id === gameState.selectedPushupVariation) || PUSHUP_VARIATIONS[0];
    const mult = gameState.intensityMultiplier * (isBossDay ? 1.25 : 1.0);
    const base = 10 + (gameState.level * 2);
    return {
      pushups: Math.round((base / v.multiplier) * mult),
      situps: Math.round((10 + (gameState.level * 2)) * mult),
      squats: Math.round((15 + (gameState.level * 2)) * mult),
      water: Math.round(((gameState.weightKg * 0.033) + 0.5) * 1000), 
      boxing: Math.round((gameState.level < 10 ? 150 : 20 + (gameState.level * 5)) * mult),
      pullups: Math.round((3 + (gameState.level * 1)) * mult),
      plank: 180
    };
  }, [gameState.level, gameState.weightKg, gameState.selectedPushupVariation, gameState.intensityMultiplier, isBossDay]);

  const handleWater = (amt: number) => {
    if (gameState.penaltyActive) return;
    setGameState(prev => {
      const next = prev.hydrationCurrent + amt;
      const done = next >= currentGoals.water && !prev.hydrationGoalReachedToday;
      let ns = { ...prev, hydrationCurrent: next };
      if (done) {
        new Audio(SUCCESS_SFX).play().catch(() => {});
        ns.hydrationGoalReachedToday = true;
        ns.quests = prev.quests.map(x => x.id === 'q8' ? { ...x, completed: true } : x);
        ns.stats.vitality += 1;
        if (ns.xp + 15 >= 100) {
          setLevelUpCinematic(true); setTimeout(() => setLevelUpCinematic(false), 2500);
          ns.level += 1; ns.xp = 0; ns.statPoints += 3; ns.rank = getRankFromLevel(ns.level);
        } else ns.xp += 15;
      }
      return ns;
    });
  };

  const handleRep = useCallback(() => {
    setGameState(prev => {
      const q = prev.quests.find(x => x.type === selectedQuestType || x.id === 'p1');
      if (!q || q.completed) return prev;
      const prog = prev.exerciseProgress[selectedQuestType] || 0;
      const inc = selectedQuestType === 'PLANK' ? 10 : 1;
      const nextProg = prog + inc;
      const target = (currentGoals as any)[selectedQuestType.toLowerCase()] || q.goal;
      const isDone = nextProg >= target;
      let ns = { ...prev, exerciseProgress: { ...prev.exerciseProgress, [selectedQuestType]: nextProg } };
      if (isDone) {
        new Audio(SUCCESS_SFX).play().catch(() => {});
        if (isBossDay && prev.lastBossRewardDate !== prev.lastLogin) {
          ns.statPoints += 1; ns.lastBossRewardDate = prev.lastLogin;
          notify("[SYSTEM: BOSS DEFEATED. +1 PERMANENT STAT POINT]");
        }
        if (selectedQuestType === 'BOXING' && prev.level >= 20) {
           const b = BOSS_LIST[Math.floor(Math.random() * BOSS_LIST.length)];
           ns.shadowArmy.push({ id: Date.now().toString(), name: b.name, extractedDate: new Date().toISOString(), icon: b.icon });
        }
        if (selectedQuestType === 'PLANK' && prev.penaltyActive) ns.penaltyActive = false;
        ns.quests = prev.quests.map(x => (x.type === selectedQuestType || x.id === 'p1') ? { ...x, completed: true } : x);
        ns.stats.strength += 1;
        if (ns.xp + 20 >= 100) {
          setLevelUpCinematic(true); setTimeout(() => setLevelUpCinematic(false), 2500);
          ns.level += 1; ns.xp = 0; ns.statPoints += 3; ns.rank = getRankFromLevel(ns.level);
        } else ns.xp += 20;
      }
      return ns;
    });
  }, [selectedQuestType, currentGoals, isBossDay]);

  if (!gameState.awakened) {
    return (
      <div className="flex flex-col min-h-screen bg-black font-orbitron items-center justify-center p-8 space-y-12">
        <div className="text-center">
          <h1 className="text-5xl font-black text-white italic tracking-tighter text-glow-blue mb-2 animate-pulse">Shadow System</h1>
          <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.5em] italic">Hunter Awakening Interface</p>
        </div>
        <div className="bg-glass border-2 border-blue-900/50 p-8 rounded-3xl w-full max-w-sm space-y-8 shadow-[0_0_50px_rgba(0,212,255,0.1)]">
          {onboarding === 1 ? (
            <div className="space-y-6">
              <div>
                <label className="text-[10px] text-blue-400 font-black uppercase tracking-widest mb-2 block">Identity Code</label>
                <input type="text" value={gameState.playerName} onChange={e => setGameState(p=>({...p, playerName: e.target.value}))} className="w-full bg-black border-2 border-gray-900 text-white p-5 rounded-2xl outline-none font-black italic uppercase text-lg tracking-widest focus:border-blue-500 transition-all" placeholder="Sung Jinwoo" />
              </div>
              <button onClick={() => setOnboarding(2)} disabled={!gameState.playerName} className="w-full bg-blue-600 py-5 rounded-2xl text-white font-black uppercase shadow-glow-blue active:scale-95 transition-all">Awaken Mana</button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-[10px] text-blue-400 font-black uppercase mb-1 block">Height (cm)</label><input type="number" onChange={e => setGameState(p=>({...p, heightCm: +e.target.value}))} className="w-full bg-black border-2 border-gray-900 text-white p-5 rounded-2xl font-black" placeholder="180" /></div>
                <div><label className="text-[10px] text-blue-400 font-black uppercase mb-1 block">Weight (kg)</label><input type="number" onChange={e => setGameState(p=>({...p, weightKg: +e.target.value}))} className="w-full bg-black border-2 border-gray-900 text-white p-5 rounded-2xl font-black" placeholder="75" /></div>
              </div>
              <button onClick={() => setGameState(p=>({...p, awakened: true}))} className="w-full bg-blue-600 py-5 rounded-2xl text-white font-black uppercase shadow-glow-blue animate-pulse">Confirm Identity</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col min-h-screen max-w-md mx-auto bg-black border-x border-gray-900 relative ${gameState.penaltyActive ? 'scanlines' : ''}`}>
      {levelUpCinematic && <div className="fixed inset-0 z-[200] bg-black/95 flex flex-col items-center justify-center space-y-4"><h2 className="text-7xl font-orbitron font-black text-white italic text-glow-blue uppercase animate-bounce">Level Up</h2></div>}
      
      {/* Vigil Active Overlay */}
      {isVigilActive && !isAlarmRinging && (
        <div className="fixed inset-0 z-[250] bg-black flex flex-col items-center justify-between p-12 animate-in fade-in duration-1000">
           <div className="text-center space-y-2 mt-10">
              <ShieldAlert size={60} className="mx-auto text-blue-600 animate-pulse" />
              <h2 className="text-xs font-black uppercase tracking-[0.5em] text-blue-500">System Monitoring</h2>
              <div className="flex items-center justify-center gap-2">
                 <div className="w-1 h-1 bg-blue-400 rounded-full animate-ping" />
                 <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Monarch Vigil Mode Active</span>
              </div>
           </div>
           
           <div className="text-center">
              <p className="text-7xl font-orbitron font-black text-white italic text-glow-blue mb-4">
                 {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
              <p className="text-[10px] font-black text-gray-700 uppercase tracking-widest">Awakening protocol primed</p>
           </div>

           <button 
             onClick={() => setIsVigilActive(false)}
             className="w-full py-4 bg-gray-900/50 border border-gray-800 rounded-2xl text-gray-500 font-orbitron font-black text-xs uppercase tracking-[0.2em] hover:text-white transition-all"
           >
             Exit Vigil
           </button>
        </div>
      )}

      {/* Alarm Ringing Overlay */}
      {isAlarmRinging && (
        <div className="fixed inset-0 z-[300] bg-black flex flex-col items-center justify-center space-y-8 animate-pulse">
           <div className="relative">
             <div className="absolute inset-0 bg-blue-500 blur-[80px] opacity-20 animate-pulse"></div>
             <Bell size={120} className="text-[#00d4ff] relative z-10 animate-bounce" />
           </div>
           <div className="text-center space-y-2">
             <h2 className="text-4xl font-orbitron font-black text-white uppercase italic tracking-tighter text-glow-blue">Arise, Monarch</h2>
             <p className="text-blue-400 font-black uppercase tracking-[0.4em]">Shadow Protocol Awakening</p>
           </div>
           <button 
             onClick={stopAlarm} 
             className="px-16 py-6 bg-red-600 border-2 border-red-400 rounded-3xl text-white font-orbitron font-black text-2xl uppercase italic tracking-widest shadow-glow-red active:scale-95 transition-all"
           >
             STOP SYSTEM
           </button>
        </div>
      )}

      {systemMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[150] w-[85%] px-6 py-4 bg-blue-900/90 border-2 border-blue-400 rounded-2xl shadow-glow-blue animate-bounce">
          <p className="text-white text-xs font-black tracking-widest text-center italic uppercase">{systemMessage}</p>
        </div>
      )}

      <header className={`p-6 pt-10 border-b border-gray-900 sticky top-0 bg-black/95 z-50 transition-colors ${gameState.penaltyActive ? 'bg-red-950/20 border-red-900' : ''}`}>
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-full border-2 ${gameState.penaltyActive ? 'border-red-500 glitch-penalty shadow-glow-red' : 'border-blue-500 shadow-glow-blue'} overflow-hidden bg-gray-900`}>
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${gameState.playerName}`} alt="avatar" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-black uppercase tracking-widest ${gameState.penaltyActive ? 'text-red-500' : 'text-blue-400'}`}>Rank {gameState.rank}</span>
                {gameState.currentStreak > 0 && (
                   <div className="flex items-center gap-1 px-2 py-0.5 bg-blue-500/10 border border-blue-500/30 rounded-full">
                      <Flame size={8} className="text-blue-400 fill-blue-400" />
                      <span className="text-[8px] font-black text-blue-400">{gameState.currentStreak} Day Streak</span>
                   </div>
                )}
              </div>
              <h1 className={`text-2xl font-orbitron font-black text-white uppercase italic tracking-tighter ${gameState.penaltyActive ? 'text-glow-red' : ''}`}>{gameState.playerName}</h1>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-gray-700 block uppercase">LVL {gameState.level}</span>
            <span className={`text-xs font-mono font-black ${gameState.penaltyActive ? 'text-red-500' : 'text-blue-400'}`}>{gameState.xp}/100 XP</span>
          </div>
        </div>
        <div className="mb-2">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] font-black text-red-500 uppercase tracking-widest italic">Adaptive Intensity</span>
            <span className="text-xs font-orbitron font-black text-white italic">{gameState.intensityMultiplier.toFixed(2)}x</span>
          </div>
          <div className="w-full h-1.5 bg-gray-900 rounded-full overflow-hidden border border-red-900/30">
            <div className="h-full intensity-meter-glow transition-all duration-1000" style={{ width: `${Math.min(100, (gameState.intensityMultiplier - 1) * 200)}%` }} />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-8 space-y-10 pb-32">
        {activeTab === 'QUESTS' && (
          <div className="space-y-10">
            <ExerciseHUD 
              activeQuest={gameState.quests.find(q => q.type === selectedQuestType || q.id === 'p1') || gameState.quests[0]}
              onRep={handleRep}
              progress={gameState.exerciseProgress[selectedQuestType] || 0}
              goal={(currentGoals as any)[selectedQuestType.toLowerCase()] || 0}
              userLevel={gameState.level}
              currentVariation={gameState.selectedPushupVariation}
              onVariationChange={id => setGameState(p=>({...p, selectedPushupVariation: id, exerciseProgress: {...p.exerciseProgress, PUSHUPS: 0}}))}
              penaltyActive={gameState.penaltyActive}
              isBossDay={isBossDay}
              intensity={gameState.intensityMultiplier}
            />
            {!gameState.penaltyActive && (
              <ManaPot 
                current={gameState.hydrationCurrent} 
                goal={currentGoals.water} 
                onAdd={handleWater} 
                isComplete={gameState.hydrationGoalReachedToday} 
              />
            )}
            <div className="space-y-4">
              <h2 className="text-sm font-orbitron font-black text-blue-200 uppercase tracking-widest italic flex items-center gap-2"><Zap size={16}/> Daily Duty</h2>
              {gameState.quests.map(q => (
                <div key={q.id} onClick={() => setSelectedQuestType(q.type)} className={`p-5 bg-glass border-2 rounded-2xl transition-all relative overflow-hidden ${q.completed ? 'border-green-500/30 opacity-60' : 'border-gray-800 active:border-blue-500'}`}>
                  {gameState.intensityMultiplier > 1 && !q.completed && <SteamEffect />}
                  <div className="flex justify-between items-center relative z-10">
                    <div>
                      <h3 className={`font-black text-sm uppercase italic tracking-wider ${q.category === 'PENALTY' ? 'text-red-500 animate-pulse' : 'text-white'}`}>{q.title}</h3>
                      <p className="text-[10px] text-gray-500 font-bold uppercase mt-1">{q.description}</p>
                    </div>
                    {q.completed ? <CheckCircle2 className="text-green-500" /> : <ChevronRight size={16} className="text-gray-700" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'STATS' && (
          <div className="space-y-8">
            <h2 className="text-sm font-orbitron font-black text-purple-200 uppercase tracking-widest italic text-center">Evolution Terminal</h2>
            <div className="grid grid-cols-2 gap-4">
               <div className="p-4 bg-glass border-2 border-blue-900/30 rounded-2xl text-center">
                  <Flame size={20} className="mx-auto text-blue-400 mb-1" />
                  <p className="text-[8px] font-black text-gray-600 uppercase">Current Streak</p>
                  <p className="text-xl font-orbitron font-black text-white italic">{gameState.currentStreak} Days</p>
               </div>
               <div className="p-4 bg-glass border-2 border-blue-900/30 rounded-2xl text-center">
                  <Trophy size={20} className="mx-auto text-yellow-500 mb-1" />
                  <p className="text-[8px] font-black text-gray-600 uppercase">Best Streak</p>
                  <p className="text-xl font-orbitron font-black text-white italic">{gameState.bestStreak} Days</p>
               </div>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {Object.entries(gameState.stats).map(([k, v]) => (
                <div key={k} className="p-6 bg-glass border-2 border-gray-900 rounded-2xl flex justify-between items-center transition-all hover:border-purple-900/40 shadow-glow-purple/5">
                  <div>
                    <h4 className="text-[10px] font-black text-gray-600 uppercase tracking-[0.2em]">{k}</h4>
                    <span className="text-4xl font-orbitron font-black text-white italic">{v}</span>
                  </div>
                  <button onClick={() => setGameState(p => ({...p, statPoints: p.statPoints-1, stats: {...p.stats, [k]: (p.stats as any)[k]+1}}))} disabled={gameState.statPoints <= 0} className={`p-4 rounded-2xl transition-all active:scale-90 ${gameState.statPoints > 0 ? 'bg-purple-600 shadow-glow-purple text-white' : 'bg-gray-950 text-gray-800'}`}>
                    <PlusCircle size={24} />
                  </button>
                </div>
              ))}
            </div>
            <div className="p-8 bg-blue-900/10 border-2 border-blue-900/30 rounded-3xl text-center">
              <p className="text-[10px] text-blue-400 font-black uppercase tracking-[0.4em]">Available Stat Points: {gameState.statPoints}</p>
            </div>
          </div>
        )}

        {activeTab === 'HISTORY' && (
          <div className="space-y-10 pb-10">
            <h2 className="text-sm font-orbitron font-black text-green-200 uppercase tracking-widest italic text-center">The Shadow Army</h2>
            <div className="grid grid-cols-3 gap-4">
              {gameState.shadowArmy.map((s, i) => (
                <div key={i} className="aspect-square bg-glass border-2 border-blue-900/30 rounded-2xl flex flex-col items-center justify-center space-y-2 group transition-all hover:border-blue-500 shadow-glow-blue/5">
                  <span className="text-4xl group-hover:scale-125 transition-transform">{s.icon}</span>
                  <span className="text-[9px] font-black text-gray-600 uppercase text-center">{s.name}</span>
                </div>
              ))}
              {gameState.shadowArmy.length === 0 && <p className="col-span-3 text-center text-xs text-gray-700 italic py-16 px-8 leading-relaxed">No shadows extracted. Reach Level 20 and dominate Shadowboxing to unlock extraction protocols.</p>}
            </div>
            <div className="space-y-4">
               <h3 className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2"><Calendar size={14}/> Daily Completion Log</h3>
               <div className="space-y-3">
                  {(Object.values(gameState.dailyLogs) as DailyLog[]).sort((a,b) => b.date.localeCompare(a.date)).slice(0, 10).map((log) => (
                    <div key={log.date} className={`p-4 bg-glass border-2 rounded-2xl flex justify-between items-center ${log.allDone ? 'border-blue-900/30' : 'border-gray-900 opacity-60'}`}>
                       <div>
                          <p className="text-[10px] font-black text-white italic">{log.date}</p>
                          <p className="text-[8px] font-bold text-gray-500 uppercase mt-1">
                             {log.completedQuestIds.length} Objectives Cleared
                          </p>
                       </div>
                       {log.allDone && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-blue-600/20 border border-blue-500/30 rounded-lg">
                             <Flame size={12} className="text-blue-400 fill-blue-400" />
                             <span className="text-[8px] font-black text-blue-400 uppercase">Monarch Day</span>
                          </div>
                       )}
                    </div>
                  ))}
                  {Object.keys(gameState.dailyLogs).length === 0 && (
                     <div className="text-center py-10 border-2 border-dashed border-gray-950 rounded-3xl opacity-20">
                        <History size={40} className="mx-auto mb-2" />
                        <p className="text-[8px] font-black uppercase">No logs recorded yet</p>
                     </div>
                  )}
               </div>
            </div>
            <div className="pt-8 text-center">
              <button disabled={gameState.level < 20} className={`w-full py-6 rounded-3xl font-orbitron font-black text-2xl uppercase italic flex items-center justify-center gap-4 transition-all shadow-glow-purple/20 ${gameState.level >= 20 ? 'bg-purple-600 border-2 border-purple-400 text-white animate-pulse' : 'bg-gray-900 border-2 border-gray-800 text-gray-700'}`}>
                {gameState.level >= 20 ? <><Ghost size={32} /> ARISE</> : <><Lock size={24} /> LOCKED UNTIL LVL 20</>}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'ALARMS' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <h2 className="text-sm font-orbitron font-black text-blue-200 uppercase tracking-widest italic text-center">Awakening Protocols</h2>
             
             {/* Vigil Mode Toggle */}
             <div className="bg-glass border-2 border-blue-900/50 rounded-3xl p-6 space-y-4 shadow-glow-blue/20">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <Eye size={20} className="text-[#00d4ff]" />
                      <h3 className="text-xs font-black uppercase text-white tracking-widest">Monarch's Vigil</h3>
                   </div>
                   <button 
                     onClick={() => setIsVigilActive(!isVigilActive)}
                     className={`w-14 h-8 rounded-full transition-all relative ${isVigilActive ? 'bg-blue-600' : 'bg-gray-800'}`}
                   >
                      <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-all ${isVigilActive ? 'left-7' : 'left-1 shadow-inner'}`} />
                   </button>
                </div>
                <p className="text-[9px] text-gray-500 font-bold uppercase italic leading-relaxed">
                   {isVigilActive 
                    ? "VIGIL ACTIVE: System will prevent sleep and ring indefinitely. Keep charger connected." 
                    : "PRIMING VIGIL: Ensures the system awakens you even if the screen is off. Recommended before bed."}
                </p>
             </div>

             <div className="bg-glass border-2 border-blue-900/30 rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-3 mb-2">
                   <Music size={20} className="text-[#00d4ff]" />
                   <h3 className="text-xs font-black uppercase text-white">System Ringtone</h3>
                </div>
                {gameState.ringtoneDataUrl ? (
                   <div className="flex items-center justify-between bg-black/40 border border-blue-900/50 p-4 rounded-2xl">
                      <div className="flex items-center gap-3">
                         <Volume2 size={16} className="text-green-500" />
                         <span className="text-[10px] font-black text-white uppercase italic">Active Audio Sync</span>
                      </div>
                      <button 
                        onClick={() => setGameState(p => ({ ...p, ringtoneDataUrl: null }))}
                        className="p-2 hover:bg-red-500/20 rounded-full transition-all text-red-500"
                      >
                         <Trash2 size={16} />
                      </button>
                   </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[10px] text-gray-500 font-bold uppercase italic">Upload your monarch ringtone to enable repeated awakening protocols.</p>
                    <label className="flex items-center justify-center gap-2 w-full py-4 border-2 border-dashed border-blue-900/50 rounded-2xl cursor-pointer hover:border-blue-400 transition-all text-blue-400 font-black text-xs uppercase tracking-widest">
                       <PlusCircle size={18} /> Sync Audio File
                       <input type="file" accept="audio/*" onChange={handleRingtoneUpload} className="hidden" />
                    </label>
                  </div>
                )}
             </div>

             <div className="bg-glass border-2 border-gray-900 rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-3 mb-2">
                   <Bell size={20} className="text-[#00d4ff]" />
                   <h3 className="text-xs font-black uppercase text-white">New Awakening Time</h3>
                </div>
                <div className="flex gap-2">
                   <input 
                     type="time" 
                     value={newAlarmTime} 
                     onChange={(e) => setNewAlarmTime(e.target.value)} 
                     className="flex-1 bg-black border-2 border-gray-900 rounded-2xl p-4 text-white font-orbitron font-black text-xl outline-none focus:border-blue-500 transition-all" 
                   />
                   <button 
                     onClick={addAlarm} 
                     disabled={!newAlarmTime}
                     className={`px-6 rounded-2xl transition-all active:scale-95 ${newAlarmTime ? 'bg-blue-600 text-white shadow-glow-blue' : 'bg-gray-900 text-gray-700'}`}
                   >
                      <PlusCircle size={24} />
                   </button>
                </div>
             </div>

             <div className="space-y-4">
                {gameState.alarms.map(alarm => (
                  <div key={alarm.id} className="bg-glass border-2 border-gray-900 rounded-3xl p-5 flex items-center justify-between transition-all hover:border-blue-900/40">
                     <div className="flex items-center gap-5">
                        <button 
                          onClick={() => toggleAlarm(alarm.id)}
                          className={`p-3 rounded-2xl transition-all ${alarm.enabled ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'bg-gray-900 text-gray-600 border border-gray-800'}`}
                        >
                           {alarm.enabled ? <Bell size={20} /> : <BellOff size={20} />}
                        </button>
                        <div>
                           <span className={`text-4xl font-orbitron font-black italic tracking-tighter ${alarm.enabled ? 'text-white text-glow-blue' : 'text-gray-700'}`}>{alarm.time}</span>
                           <p className="text-[8px] font-black text-gray-600 uppercase tracking-widest mt-1">{alarm.label}</p>
                        </div>
                     </div>
                     <button 
                       onClick={() => removeAlarm(alarm.id)} 
                       className="p-4 text-gray-800 hover:text-red-500 transition-all"
                     >
                        <Trash2 size={20} />
                     </button>
                  </div>
                ))}
                {gameState.alarms.length === 0 && (
                  <div className="text-center py-10 opacity-30">
                     <Clock size={40} className="mx-auto mb-3" />
                     <p className="text-xs font-black uppercase tracking-widest">No awakening timers established</p>
                  </div>
                )}
             </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-black/95 border-t-2 border-gray-900 safe-pb z-[100] flex justify-around py-4 px-6">
        {[
          { id: 'QUESTS', icon: Trophy, label: 'Train' },
          { id: 'ALARMS', icon: Clock, label: 'Wake' },
          { id: 'STATS', icon: User, label: 'Hunter' },
          { id: 'HISTORY', icon: Ghost, label: 'Army' }
        ].map(item => (
          <button key={item.id} onClick={() => setActiveTab(item.id as TabType)} className={`flex flex-col items-center flex-1 py-1 transition-all active:scale-90 ${activeTab === item.id ? 'text-blue-400 scale-110' : 'text-gray-700'}`}>
            <item.icon size={24} strokeWidth={activeTab === item.id ? 3 : 2} />
            <span className="text-[9px] font-black uppercase mt-1.5 tracking-[0.2em]">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
