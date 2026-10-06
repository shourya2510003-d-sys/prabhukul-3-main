import re
with open('src/components/common/GlobalAudioPlayer.jsx', 'r') as f:
    content = f.read()

content = content.replace(
"""    const savedState = localStorage.getItem('pk_global_audio_unmuted');
    if (savedState === 'false') {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }""",
"""    const savedState = localStorage.getItem('pk_global_audio_muted');
    if (savedState === 'true') {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }"""
)

content = content.replace(
"""  const toggleMute = () => {
    const newState = !isMuted;
    setIsMuted(newState);
    localStorage.setItem('pk_global_audio_unmuted', newState.toString());
  };""",
"""  const toggleMute = () => {
    const newState = !isMuted;
    setIsMuted(newState);
    localStorage.setItem('pk_global_audio_muted', newState.toString());
  };"""
)

with open('src/components/common/GlobalAudioPlayer.jsx', 'w') as f:
    f.write(content)
