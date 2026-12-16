// Measured original MP3 integrated loudness, attenuation only to -25.02 LUFS (or peak limit).
export const VOICE_LEVELS={"0":0.881,"1":0.9694,"2":0.8035,"3":1,"4":0.7638,"5":0.7925,"6":0.811,"7":0.827,"8":0.8337,"9":0.7952,"tutorial":0.7771,"welcome":0.8204};
const BODY_NAMES=["sun","mercury","venus","earth","moon","mars","jupiter","saturn","uranus","neptune"];
export function voiceFilename(id){id=String(id);if(/^\d$/.test(id))return "planet_"+BODY_NAMES[Number(id)]+".mp3";const m=/^interior_(\d)$/.exec(id);return m?"interior_"+BODY_NAMES[Number(m[1])]+".mp3":id+".mp3"}
