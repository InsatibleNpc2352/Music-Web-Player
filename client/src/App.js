import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, 
  Home, Search, Library, Upload,
  Shuffle, Repeat, Music, User, Video, X, Folder
} from 'lucide-react';

// --- Components ---

const Sidebar = ({ activeTab, setActiveTab }) => (
  <div className="w-20 md:w-64 bg-black/40 backdrop-blur-xl border-r border-white/5 flex flex-col h-full shrink-0 z-20 transition-all duration-300">
    <div className="p-6 flex items-center gap-3">
      <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg flex items-center justify-center shrink-0 shadow-lg">
        <Music className="text-white w-5 h-5" />
      </div>
      <h1 className="text-xl font-bold text-white hidden md:block">Musify</h1>
    </div>
    <nav className="flex-1 px-4 space-y-2">
      {[
          { id: 'home', icon: Home, label: 'Home' }, 
          { id: 'search', icon: Search, label: 'Search' }, 
          { id: 'library', icon: Library, label: 'Library' },
          { id: 'local', icon: Folder, label: 'Local Files' } // NEW TAB
      ].map((item) => (
        <button key={item.id} onClick={() => setActiveTab(item.id)}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === item.id ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
          <item.icon className="w-5 h-5" />
          <span className="font-medium hidden md:block">{item.label}</span>
        </button>
      ))}
    </nav>
  </div>
);

const SongCard = ({ song, isCurrent, onClick }) => (
  <div onClick={onClick} className={`group p-4 rounded-2xl cursor-pointer transition-all hover:-translate-y-2 ${isCurrent ? 'bg-white/10' : 'bg-white/5 hover:bg-white/10'}`}>
    <div className="relative aspect-square mb-4 rounded-xl overflow-hidden shadow-lg bg-gray-800 flex items-center justify-center">
      {song.cover ? (
          <img src={song.cover} alt={song.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
      ) : (
          <Music className="w-12 h-12 text-gray-600" />
      )}
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
        <Play className="w-12 h-12 text-white fill-current" />
      </div>
    </div>
    <h3 className="font-bold truncate text-white">{song.title}</h3>
    <p className="text-sm text-gray-400 truncate">{song.artist}</p>
  </div>
);

const formatTime = (seconds) => {
    if (!seconds) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const PlayerBar = ({ currentSong, isPlaying, togglePlay, nextSong, prevSong, volume, setVolume, currentTime, duration, onSeek }) => {
  return (
    <div className="h-24 bg-black/90 border-t border-white/10 fixed bottom-0 left-0 right-0 z-50 flex items-center px-6 justify-between backdrop-blur-md">
      {/* Left: Song Info */}
      <div className="flex items-center gap-4 w-1/4 min-w-0">
        {currentSong && (
          <>
            <img src={currentSong.cover || "https://i.postimg.cc/0QNxYz4V/social.png"} className="w-14 h-14 rounded shadow-lg object-cover" alt="" />
            <div className="overflow-hidden">
              <h4 className="text-white font-bold truncate text-sm md:text-base">{currentSong.title}</h4>
              <p className="text-xs text-gray-400 truncate">{currentSong.artist}</p>
            </div>
          </>
        )}
      </div>

      {/* Center: Controls & Progress */}
      <div className="flex flex-col items-center w-2/4 max-w-xl">
        <div className="flex items-center gap-6 mb-1">
            <button className="text-gray-400 hover:text-white transition-colors"><Shuffle className="w-4 h-4" /></button>
            <button onClick={prevSong} className="text-gray-300 hover:text-white transition-colors"><SkipBack className="w-5 h-5 fill-current" /></button>
            <button onClick={togglePlay} className="w-10 h-10 rounded-full bg-white flex items-center justify-center hover:scale-105 transition-transform shadow-md shadow-white/20">
                {isPlaying ? <Pause className="w-5 h-5 text-black fill-current" /> : <Play className="w-5 h-5 text-black fill-current ml-0.5" />}
            </button>
            <button onClick={nextSong} className="text-gray-300 hover:text-white transition-colors"><SkipForward className="w-5 h-5 fill-current" /></button>
            <button className="text-gray-400 hover:text-white transition-colors"><Repeat className="w-4 h-4" /></button>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full flex items-center gap-2 text-xs text-gray-400 font-mono mt-1">
            <span>{formatTime(currentTime)}</span>
            <input 
                type="range" 
                min="0" 
                max={duration || 100} 
                value={currentTime} 
                onChange={(e) => onSeek(parseFloat(e.target.value))}
                className="flex-1 h-1 bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white hover:[&::-webkit-slider-thumb]:scale-110 transition-all"
            />
            <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Volume */}
      <div className="flex items-center justify-end gap-3 w-1/4">
        <div className="flex items-center gap-2 group">
          <button onClick={() => setVolume(volume === 0 ? 0.5 : 0)}>
            {volume === 0 ? (
              <VolumeX className="w-5 h-5 text-gray-400" />
            ) : (
              <Volume2 className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
            )}
          </button>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={volume * 100} 
            onChange={(e) => setVolume(e.target.value / 100)}
            className="w-20 h-1 bg-gray-700 rounded-full cursor-pointer appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white group-hover:[&::-webkit-slider-thumb]:bg-green-400 transition-all"
          />
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [songs, setSongs] = useState([]);
  const [localSongs, setLocalSongs] = useState([]); // NEW: State for local files
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [videoId, setVideoId] = useState(null);
  
  // Playback State
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const playerRef = useRef(null); // YouTube Player
  const audioRef = useRef(new Audio()); // NEW: Local Audio Player
  const intervalRef = useRef(null);

  // Load API Data
  useEffect(() => {
    fetch('http://localhost:5000/api/songs').then(res=>res.json()).then(setSongs).catch(console.error);
    
    // Load YouTube API
    if (!window.YT) {
        const tag = document.createElement('script');
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }
  }, []);

  // --- LOCAL FILE HANDLING ---
  const handleFileUpload = (event) => {
      const files = Array.from(event.target.files);
      const newLocalSongs = files.map((file, index) => ({
          id: `local-${Date.now()}-${index}`,
          title: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
          artist: "Local File",
          cover: null, // No cover for local files unless parsed
          src: URL.createObjectURL(file), // Create playable URL
          isLocal: true
      }));
      setLocalSongs([...localSongs, ...newLocalSongs]);
  };

  // --- PLAYBACK LOGIC SWITCHER ---
  // We need to handle both YouTube and Local Audio
  useEffect(() => {
      if (!currentSong) return;

      if (currentSong.isLocal) {
          // --- LOCAL PLAYBACK MODE ---
          if (playerRef.current && playerRef.current.stopVideo) playerRef.current.stopVideo(); // Stop YouTube
          
          const audio = audioRef.current;
          audio.src = currentSong.src;
          audio.volume = volume;
          audio.play().then(() => setIsPlaying(true)).catch(console.error);
          
          const updateTime = () => {
              setCurrentTime(audio.currentTime);
              setDuration(audio.duration);
          };
          const handleEnd = () => handleNext();

          audio.addEventListener('timeupdate', updateTime);
          audio.addEventListener('ended', handleEnd);
          
          return () => {
              audio.removeEventListener('timeupdate', updateTime);
              audio.removeEventListener('ended', handleEnd);
          };

      } else {
          // --- YOUTUBE PLAYBACK MODE ---
          audioRef.current.pause(); // Stop Local Audio
          // The YouTube effect below handles the rest
          if (videoId && window.YT && playerRef.current) {
             playerRef.current.loadVideoById(videoId);
          }
      }
  }, [currentSong, videoId]); // Trigger when song or ID changes

  // Initialize YouTube Player
  useEffect(() => {
    if (window.YT && !playerRef.current) {
        playerRef.current = new window.YT.Player('hidden-player', {
            height: '100%',
            width: '100%',
            playerVars: { autoplay: 1, controls: 0 },
            events: {
                'onReady': (e) => e.target.setVolume(volume * 100),
                'onStateChange': (e) => {
                    if (e.data === window.YT.PlayerState.PLAYING) {
                        setIsPlaying(true);
                        setDuration(e.target.getDuration());
                    }
                    if (e.data === window.YT.PlayerState.PAUSED) setIsPlaying(false);
                    if (e.data === window.YT.PlayerState.ENDED) handleNext();
                }
            }
        });
    }
  }, [activeTab]); // Just to ensure mount

  // Progress Polling (Unified)
  useEffect(() => {
    if (isPlaying) {
        intervalRef.current = setInterval(() => {
            if (currentSong?.isLocal) {
                // Local audio updates via event listener, but safe to sync
                setCurrentTime(audioRef.current.currentTime);
            } else if (playerRef.current && playerRef.current.getCurrentTime) {
                // YouTube polling
                setCurrentTime(playerRef.current.getCurrentTime());
            }
        }, 1000);
    } else {
        clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, currentSong]);

  // Unified Volume Control
  useEffect(() => {
    audioRef.current.volume = volume;
    if (playerRef.current && playerRef.current.setVolume) {
        playerRef.current.setVolume(volume * 100);
    }
  }, [volume]);

  // Unified Play/Pause
  const togglePlay = () => {
      const newState = !isPlaying;
      setIsPlaying(newState);
      
      if (currentSong?.isLocal) {
          newState ? audioRef.current.play() : audioRef.current.pause();
      } else {
          if (playerRef.current && playerRef.current.playVideo) {
              newState ? playerRef.current.playVideo() : playerRef.current.pauseVideo();
          }
      }
  };

  const handleSeek = (time) => {
      setCurrentTime(time);
      if (currentSong?.isLocal) {
          audioRef.current.currentTime = time;
      } else if (playerRef.current) {
          playerRef.current.seekTo(time);
      }
  };

  // --- Search & Fetch Logic (Same as before) ---
  useEffect(() => {
    const t = setTimeout(() => {
        if (searchQuery.length > 2) fetch(`http://localhost:5000/api/search?q=${searchQuery}`).then(r=>r.json()).then(setSearchResults);
    }, 500);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const fetchVideoId = async (query) => {
    try {
      const response = await fetch(`http://localhost:5000/api/youtube?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      if (data && data.videoId) return data.videoId;
    } catch (error) { console.error(error); }
    return null;
  };

  const playSong = async (song) => {
    if (currentSong?.id === song.id) { togglePlay(); return; }

    setIsPlaying(false);
    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(0);

    if (!song.isLocal) {
        setVideoId(null); 
        const query = `${song.title} ${song.artist} official audio`;
        const vidId = await fetchVideoId(query);
        if (vidId) setVideoId(vidId);
        else alert("Could not find this song.");
        
        // Only recommend for API songs
        fetch('http://localhost:5000/api/recommend', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({song: song.title}) }).catch(() => {});
    }
  };

  const handleNext = () => {
      if (!currentSong) return;
      const list = currentSong.isLocal ? localSongs : songs;
      const idx = list.findIndex(s => s.id === currentSong.id);
      playSong(list[(idx + 1) % list.length]);
  };

  const handlePrev = () => {
      if (!currentSong) return;
      const list = currentSong.isLocal ? localSongs : songs;
      const idx = list.findIndex(s => s.id === currentSong.id);
      playSong(list[(idx - 1 + list.length) % list.length]);
  };

  return (
    <div className="flex h-screen bg-black text-white font-sans overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="flex-1 flex flex-col relative">
        <header className="p-6 flex justify-between z-20">
            <div onClick={() => setActiveTab('search')} className="flex items-center gap-3 bg-white/10 rounded-full py-3 px-4 w-96 cursor-pointer">
                <Search className="w-5 h-5 text-gray-400" />
                <span className="text-gray-400 text-sm">Search songs...</span>
            </div>
            <div className="flex items-center gap-4">
               <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center"><User className="w-5 h-5" /></div>
            </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 pb-32">
            {activeTab === 'search' && (
                <div className="animate-in fade-in">
                    <input type="text" value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} placeholder="Search..." className="w-full bg-transparent text-3xl font-bold outline-none mb-8 border-b border-gray-700 pb-2" autoFocus />
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">{searchResults.map(s => <SongCard key={s.id} song={s} isCurrent={currentSong?.id === s.id} onClick={()=>playSong(s)} />)}</div>
                </div>
            )}
            
            {activeTab === 'home' && (
                <div className="animate-in fade-in">
                    <h2 className="text-2xl font-bold mb-6">Home</h2>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                        {songs.map(s => <SongCard key={s.id} song={s} isCurrent={currentSong?.id === s.id} onClick={()=>playSong(s)} />)}
                    </div>
                </div>
            )}

            {activeTab === 'library' && (
                <div className="animate-in fade-in">
                    <h2 className="text-2xl font-bold mb-6">Your Library</h2>
                    <div className="bg-white/5 rounded-lg p-4">
                        {songs.map((s, i) => (
                            <div key={s.id} onClick={()=>playSong(s)} className="flex items-center gap-4 p-3 hover:bg-white/10 rounded cursor-pointer">
                                <span className="text-gray-500">{i+1}</span>
                                <img src={s.cover} className="w-10 h-10 rounded" alt="" />
                                <div>
                                    <div className="font-bold">{s.title}</div>
                                    <div className="text-sm text-gray-400">{s.artist}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* LOCAL FILES VIEW */}
            {activeTab === 'local' && (
                <div className="animate-in fade-in">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Local Files</h2>
                        <label className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-full cursor-pointer transition-colors font-semibold">
                            <Upload className="w-4 h-4" /> Add Music
                            <input type="file" accept="audio/*" multiple className="hidden" onChange={handleFileUpload} />
                        </label>
                    </div>
                    
                    {localSongs.length === 0 ? (
                        <div className="text-center text-gray-500 mt-20">
                            <Music className="w-16 h-16 mx-auto mb-4 opacity-20" />
                            <p>No local songs added yet.</p>
                            <p className="text-sm">Click "Add Music" to play MP3s from your device.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                            {localSongs.map(s => <SongCard key={s.id} song={s} isCurrent={currentSong?.id === s.id} onClick={()=>playSong(s)} />)}
                        </div>
                    )}
                </div>
            )}
        </div>

        {/* HIDDEN PLAYER CONTAINER */}
        <div className="absolute bottom-0 right-0 w-1 h-1 opacity-0 pointer-events-none overflow-hidden">
            <div id="hidden-player"></div>
        </div>
        
      </div>

      <PlayerBar 
        currentSong={currentSong} 
        isPlaying={isPlaying} 
        togglePlay={togglePlay} 
        nextSong={handleNext} 
        prevSong={handlePrev}
        volume={volume}
        setVolume={setVolume}
        currentTime={currentTime}
        duration={duration}
        onSeek={handleSeek}
      />
    </div>
  );
}