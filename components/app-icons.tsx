export const FinderIcon = () => (
  <div className="w-full h-full rounded-[22%] overflow-hidden bg-[#2693fa]">
    <img
      src="/finder-icon.png"
      alt="Finder"
      className="w-full h-full object-cover"
    />
  </div>
)

export const SafariIcon = () => (
  <div className="w-full h-full rounded-[22%] overflow-hidden">
    <img
      src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/images-V4Q21hXOK9GNFULWIvh5QmeJfVBfSO.jpg"
      alt="Safari"
      className="w-full h-full object-cover"
    />
  </div>
)

export const MessagesIcon = () => (
  <div className="w-full h-full rounded-[22%] bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-lg">
    <svg viewBox="0 0 64 64" className="w-3/4 h-3/4" fill="white">
      <path d="M32 8C18.745 8 8 17.523 8 29.333c0 6.4 3.2 12.134 8.267 16.134v8.8l8.533-4.667c2.4.8 4.933 1.2 7.2 1.2 13.255 0 24-9.523 24-21.333S45.255 8 32 8z" />
    </svg>
  </div>
)

export const SoundIcon = () => (
  <div className="w-full h-full rounded-[22%] overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-rose-500 flex items-center justify-center shadow-inner relative">
    <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent rounded-t-[22%]" />
    <div className="relative flex items-center justify-center text-white drop-shadow-md">
      <svg className="w-7 h-7 sm:w-8 sm:h-8" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07l-1.41-1.41a3 3 0 0 0 0-4.24l1.41-1.42zM19.07 4.93a10 10 0 0 1 0 14.14l-1.41-1.41a8 8 0 0 0 0-11.31l1.41-1.42z" />
      </svg>
    </div>
  </div>
)

export const MusicIcon = SoundIcon


export const NotesIcon = ({ className }: { className?: string }) => (
  <div className={`w-full h-full aspect-square rounded-[22%] shadow-lg overflow-hidden shrink-0 ${className || ""}`}>
    <img
      src="/notes-icon.png"
      alt="Notes"
      className="w-full h-full object-cover"
    />
  </div>
)

export const TerminalIcon = () => (
  <div className="w-full h-full rounded-[22%] overflow-hidden">
    <img
      src="/terminal-icon.png"
      alt="Terminal"
      className="w-full h-full object-cover"
    />
  </div>
)

export const SettingsIcon = () => (
  <div className="w-full h-full rounded-[22%] overflow-hidden">
    <img
      src="/settings-icon.png"
      alt="Settings"
      className="w-full h-full object-cover"
    />
  </div>
)

export const LaunchpadIcon = ({ className }: { className?: string }) => (
  <div className={`w-[50px] h-[50px] rounded-[22%] bg-gradient-to-br from-[#2a303c] via-[#1e232e] to-[#141820] flex items-center justify-center p-2 overflow-hidden shadow-md select-none shrink-0 ${className || ""}`}>
    <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
      <circle cx="26" cy="26" r="9.5" fill="white" />
      <circle cx="50" cy="26" r="9.5" fill="white" />
      <circle cx="74" cy="26" r="9.5" fill="white" />
      <circle cx="26" cy="50" r="9.5" fill="white" />
      <circle cx="50" cy="50" r="9.5" fill="white" />
      <circle cx="74" cy="50" r="9.5" fill="white" />
      <circle cx="26" cy="74" r="9.5" fill="white" />
      <circle cx="50" cy="74" r="9.5" fill="white" />
      <circle cx="74" cy="74" r="9.5" fill="white" />
    </svg>
  </div>
)

export const MacOSFolderIcon = ({ className }: { className?: string }) => (
  <div className={`macos-folder w-[64px] h-[54px] flex items-center justify-center select-none shrink-0 ${className || ""}`}>
    <img
      src="/macos-folder.png"
      alt="macOS Folder"
      className="w-full h-full object-contain filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.18)] transition-transform duration-150 hover:scale-105"
      draggable={false}
    />
  </div>
)

export const FolderIcon = MacOSFolderIcon

export const DocumentsIcon = () => (
  <div className="w-full h-full rounded-[22%] overflow-hidden">
    <img
      src="https://blob.v0.app/your-documents-image-url.jpg"
      alt="Documents"
      className="w-full h-full object-cover"
    />
  </div>
)

export const DownloadsIcon = MacOSFolderIcon

