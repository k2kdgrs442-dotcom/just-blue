import { emptyFields, type CategoryId, type Material, type MaterialFields } from './model'

function example(
  category: CategoryId, id: string, title: string, subcategory: string, type: string,
  description: string, tags: string[], data: Partial<MaterialFields>, date: string,
): Material {
  return { ...emptyFields(), category, id, title, subcategory, type, description, tags, publishedAt: date, ...data }
}

export const samples = [
  example('photos', 'above-the-silence', 'Above the Silence', 'Nature', 'Landscape', 'The first light touches a snow-covered summit while the valley is still asleep.', ['mountains', 'blue hour', 'winter'], { fileUrl: '/img/photos-0.webp', aspect: 'tall' }, '2026-05-24'),
  example('photos', 'liquid-light', 'Liquid Light', 'Abstract', 'Texture', 'Sunlight draws fleeting silver patterns across a shallow stretch of clear water.', ['water', 'turquoise', 'sunlight'], { fileUrl: '/img/photos-1.webp', aspect: 'square' }, '2026-05-22'),
  example('photos', 'blue-hydrangea', 'Blue Hydrangea', 'Nature', 'Botanical', 'A single hydrangea in soft light, with petals shifting from powder blue to periwinkle.', ['flowers', 'botanical', 'periwinkle'], { fileUrl: '/img/photos-2.webp', aspect: 'portrait' }, '2026-05-19'),
  example('photos', 'somewhere-at-sea', 'Somewhere at Sea', 'Travel', 'Seascape', 'A white sail crosses a quiet horizon under an open blue sky.', ['ocean', 'sailing', 'coast'], { fileUrl: '/img/photos-3.webp', aspect: 'wide' }, '2026-05-16'),

  example('videos', 'tide-study', 'Tide Study', 'Nature', 'Short film', 'A short moving study of white foam and deep blue water.', ['ocean', 'waves'], { fileUrl: '/media/tide.mp4', coverUrl: '/img/more-0.webp', aspect: 'wide' }, '2026-05-23'),
  example('videos', 'rain-on-glass', 'Rain on Glass', 'Urban', 'Short film', 'The city blurs through a rain-covered window at dusk.', ['rain', 'city', 'dusk'], { fileUrl: '/media/rain.mp4', coverUrl: '/img/more-1.webp', aspect: 'portrait' }, '2026-05-20'),
  example('videos', 'after-the-moonrise', 'After the Moonrise', 'Ambient', 'Slow motion', 'A slow drift across reflected moonlight and a powder-blue horizon.', ['moon', 'water'], { fileUrl: '/media/moon.mp4', coverUrl: '/img/more-3.webp', aspect: 'square' }, '2026-05-17'),
  example('videos', 'the-open-window', 'The Open Window', 'Urban', 'Timelapse', 'A quiet frame of a room and its blue evening light.', ['window', 'evening'], { fileUrl: '/media/window.mp4', coverUrl: '/img/extra-3.webp', aspect: 'tall' }, '2026-05-12'),

  example('gifs', 'satin-current', 'Satin Current', 'Abstract', 'Loop', 'A looping drift across folds of pale blue satin.', ['fabric', 'texture', 'loop'], { fileUrl: '/media/satin.gif', coverUrl: '/img/more-2.webp', aspect: 'square' }, '2026-05-26'),
  example('gifs', 'soft-focus', 'Soft Focus', 'Abstract', 'Animation', 'Morning light moves across a plane of frosted glass.', ['frost', 'light'], { fileUrl: '/media/glass.gif', coverUrl: '/img/extra-0.webp', aspect: 'tall' }, '2026-05-21'),
  example('gifs', 'jelly-drift', 'Jelly Drift', 'Nature', 'Loop', 'An illustrated loop of a translucent jellyfish suspended in blue.', ['jellyfish', 'underwater'], { fileUrl: '/media/jelly.gif', coverUrl: '/img/extra-2.webp', aspect: 'portrait' }, '2026-05-18'),
  example('gifs', 'silver-coast', 'Silver Coast', 'Nature', 'Cinemagraph', 'A soft back-and-forth across a rocky blue shore.', ['sea', 'coast'], { fileUrl: '/media/coast.gif', coverUrl: '/img/extra-1.webp', aspect: 'wide' }, '2026-05-14'),

  example('texts', 'notes-from-the-blue-hour', 'Notes from the Blue Hour', 'Prose', 'Reflection', 'A brief reflection on the moment after sunset.', ['dusk', 'quiet'], { text: 'For a moment after sunset the windows and the sky are the same color. The streetlights have just come on. Somewhere above them, the first star is already there.', aspect: 'tall' }, '2026-05-27'),
  example('texts', 'waterline', 'Waterline', 'Poetry', 'Haiku', 'Three lines for the edge of the sea.', ['sea', 'poetry'], { text: 'Silver on the tide\nA gull turns into the wind\nNothing holds it here', aspect: 'wide' }, '2026-05-25'),
  example('texts', 'the-color-of-distance', 'The Color of Distance', 'Poetry', 'Poem', 'A short poem about the mountains seen from a moving train.', ['mountains', 'travel'], { text: 'The hills go blue before they end.\nBetween each ridge a little sky\nhas come to rest.', aspect: 'portrait' }, '2026-05-15'),
  example('texts', 'postcard-without-an-address', 'Postcard Without an Address', 'Prose', 'Microfiction', 'A pocket-sized story from a coastal town.', ['postcard', 'coast'], { text: 'I found your postcard in a secondhand coat. The picture was all sea, and on the back you had written only the date. I took the train on the same day, thirty years later.', aspect: 'square' }, '2026-05-11'),

  example('music', 'tidal-memory', 'Tidal Memory', 'Ambient', 'Soundscape', 'A short original ambient study with slow, rising tones.', ['ambient', 'water'], { fileUrl: '/media/tidal.mp3', coverUrl: '/img/extra-1.webp', aspect: 'wide' }, '2026-05-28'),
  example('music', 'silver-notes', 'Silver Notes', 'Instrumental', 'Electronic', 'A sequence of quiet, bell-like notes over a soft electronic bed.', ['instrumental', 'bells'], { fileUrl: '/media/silver.mp3', coverUrl: '/img/more-2.webp', aspect: 'tall' }, '2026-05-20'),
  example('music', 'periwinkle', 'Periwinkle', 'Instrumental', 'Electronic', 'A gentle electronic pulse with a sparse, shifting melody.', ['electronic', 'mellow'], { fileUrl: '/media/periwinkle.mp3', coverUrl: '/img/extra-0.webp', aspect: 'square' }, '2026-05-18'),
  example('music', 'under-still-water', 'Under Still Water', 'Ambient', 'Drone', 'An original miniature built from one low, slowly changing chord.', ['drone', 'meditative'], { fileUrl: '/media/still.mp3', coverUrl: '/img/extra-2.webp', aspect: 'portrait' }, '2026-05-10'),
]
