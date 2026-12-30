// Etichette dei comandi comuni (pausa, filmati, lente), nelle due lingue.

export const ui = {
  it: {
    pauseAll: 'Ferma le animazioni',
    resumeAll: 'Riprendi le animazioni',
    playVideo: 'Avvia il filmato',
    pauseVideo: 'Ferma il filmato',
    prevObject: 'Oggetto precedente',
    nextObject: 'Oggetto successivo',
  },
  en: {
    pauseAll: 'Pause animations',
    resumeAll: 'Resume animations',
    playVideo: 'Play the clip',
    pauseVideo: 'Pause the clip',
    prevObject: 'Previous object',
    nextObject: 'Next object',
  },
}

export type UiText = (typeof ui)['it']
