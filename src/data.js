// Sample places with editorial calm ratings, created for the Stillpoint demo.
// They are clearly labelled as sample data in the UI; user-added places are
// stored separately in localStorage (Amplify Data later, once the AWS
// account exists).
export const DIMENSIONS = ['Quiet', 'Light', 'Uncrowded', 'Stay-friendly', 'Work-ready']

export const MOODS = [
  { id: 'focus', label: 'Focus deeply', weights: [3, 1, 2, 2, 3], blurb: 'deep focus' },
  { id: 'recover', label: 'Recover', weights: [3, 2, 3, 1, 0], blurb: 'recovery' },
  { id: 'read', label: 'Read slowly', weights: [3, 3, 2, 3, 0], blurb: 'slow reading' },
  { id: 'talk', label: 'Talk softly', weights: [2, 2, 1, 3, 0], blurb: 'a soft conversation' },
]

export const TYPES = ['Café', 'Library', 'Park corner', 'Study room', 'Bookstore', 'Tea house']

// hours: [openHour, closeHour] in 24h local time; closeHour may be 24.
export const SAMPLE_PLACES = [
  { id: 's1', name: 'Willow Lane Reading Room', type: 'Library', distanceKm: 0.6, score: 94, tags: ['low light', 'no music', 'corner seats', 'stay all day'], best: 'Weekday mornings', hours: [8, 22], dims: [96, 88, 95, 98, 70], note: 'A hushed reading room where the loudest sound is a page turning.' },
  { id: 's2', name: 'Fern & Stone Café', type: 'Café', distanceKm: 0.9, score: 88, tags: ['plants everywhere', 'soft jazz, low volume', 'window seats'], best: 'Before 11am', hours: [7, 19], dims: [84, 92, 80, 86, 95], note: 'Sun through fern leaves, laptops welcome, nobody rushes you.' },
  { id: 's3', name: 'North Garden Bench No. 7', type: 'Park corner', distanceKm: 1.2, score: 91, tags: ['under old trees', 'birdsong only', 'no through traffic'], best: 'Golden hour', hours: [6, 21], dims: [93, 97, 90, 60, 20], note: 'One bench the city forgot, facing the pond instead of the path.' },
  { id: 's4', name: 'The Slow Bookshop', type: 'Bookstore', distanceKm: 1.5, score: 86, tags: ['reading nooks', 'tea corner', 'staff speak softly'], best: 'Rainy afternoons', hours: [10, 21], dims: [88, 85, 82, 90, 55], note: 'Browse for an hour, buy one book, leave calmer than you came.' },
  { id: 's5', name: 'Atelier Study Room', type: 'Study room', distanceKm: 2.0, score: 90, tags: ['single desks', 'warm lamps', 'phones on silent'], best: 'Evenings', hours: [8, 24], dims: [95, 90, 88, 96, 98], note: 'Rows of single desks and a house rule everyone actually keeps.' },
  { id: 's6', name: 'Paper Crane Tea House', type: 'Tea house', distanceKm: 1.8, score: 92, tags: ['tatami corners', 'whispered orders', 'no laptops'], best: 'Mid-afternoon', hours: [11, 22], dims: [94, 86, 89, 92, 30], note: 'Tea poured slowly, conversations kept at the volume of steam.' },
  { id: 's7', name: 'Harbour Steps, East End', type: 'Park corner', distanceKm: 3.1, score: 83, tags: ['water sounds', 'wide sky', 'wind, not people'], best: 'Early morning', hours: [0, 24], dims: [85, 98, 84, 55, 15], note: 'Sit where the harbour goes quiet and watch the light change.' },
  { id: 's8', name: 'Mono Coffee, Back Room', type: 'Café', distanceKm: 1.1, score: 85, tags: ['back room is silent', 'single-origin only', 'no group tables'], best: 'Weekday afternoons', hours: [8, 18], dims: [87, 78, 83, 84, 92], note: 'The front hums; the back room is a library that serves espresso.' },
  { id: 's9', name: 'City Archive Reading Hall', type: 'Library', distanceKm: 2.6, score: 93, tags: ['high ceilings', 'green lamps', 'reservation desks'], best: 'Tuesday to Thursday', hours: [9, 20], dims: [97, 82, 93, 95, 76], note: 'A century of quiet, kept by archivists who love it that way.' },
  { id: 's10', name: 'The Listening Bar (Daytime)', type: 'Tea house', distanceKm: 2.3, score: 81, tags: ['vinyl at low volume', 'counter seats', 'no talking over records'], best: 'Before 5pm', hours: [12, 23], dims: [80, 72, 78, 88, 40], note: 'Music you feel more than hear, and a room that listens back.' },
  { id: 's11', name: 'Botanical Glasshouse Bench', type: 'Park corner', distanceKm: 2.9, score: 89, tags: ['warm humid air', 'green light', 'hidden bench'], best: 'Winter mornings', hours: [9, 17], dims: [90, 94, 86, 70, 25], note: 'A bench behind the ferns where winter cannot reach you.' },
  { id: 's12', name: 'Night Owl Study Café', type: 'Study room', distanceKm: 1.6, score: 84, tags: ['open late', 'dim corners', 'focus timers on tables'], best: 'After 9pm', hours: [10, 24], dims: [86, 74, 81, 93, 96], note: 'For the hours when the city sleeps and your mind finally works.' },
  { id: 's13', name: 'Secondhand Atlas Books', type: 'Bookstore', distanceKm: 0.8, score: 82, tags: ['map drawers', 'dusty sunlight', 'cat asleep by the till'], best: 'Saturday mornings', hours: [10, 19], dims: [83, 84, 79, 78, 35], note: 'Old maps, older quiet, and a cat who sets the volume.' },
]

export function matchScore(place, mood, stimulation) {
  const w = mood.weights
  const total = w.reduce((a, b) => a + b, 0)
  const base = place.dims.reduce((t, d, i) => t + d * w[i], 0) / total
  // Low stimulation tolerance penalises places that are not truly quiet.
  const penalty = ((100 - stimulation) * Math.max(0, 90 - place.dims[0])) / 200
  return Math.round(base - penalty)
}

export function isOpenNow(place, now = new Date()) {
  const h = now.getHours() + now.getMinutes() / 60
  const [open, close] = place.hours
  return h >= open && h < close
}

export function formatHours(place) {
  const fmt = (h) => (h === 24 ? 'midnight' : h === 0 ? 'midnight' : h < 12 ? `${h}am` : h === 12 ? 'noon' : `${h - 12}pm`)
  if (place.hours[0] === 0 && place.hours[1] === 24) return 'Open 24 hours'
  return `${fmt(place.hours[0])} – ${fmt(place.hours[1])}`
}
