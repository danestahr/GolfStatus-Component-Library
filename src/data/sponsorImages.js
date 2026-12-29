// THE FILE THE SPONSOR IMAGES PLUG INTO.
// Drop files into src/assets/sponsors/logos-2x1/ (2:1) and
// src/assets/sponsors/in-app-4x1/ (4:1); they're found automatically here.
// "…/Chick-fil-A" style file names → "chickfila": drop the folder, the _2-1 /
// -4-1 ratio suffix, "-new", and punctuation.
const slugOf = path => path.split('/').pop().replace(/\.[^.]+$/, '').replace(/[_-][24][_-]1$/i, '').replace(/-new$/i, '').replace(/[^a-z0-9]/gi, '').toLowerCase()

// Ignore a file that's in the wrong ratio folder (e.g. a 4-1 in the 2:1 folder).
const only = (files, ratio) => Object.fromEntries(Object.entries(files).filter(([path]) => new RegExp(`[_-]${ratio}[_-]1\\.`, 'i').test(path)))

const byName = files => Object.entries(files).sort(([a], [b]) => a.localeCompare(b)).map(([, url]) => url)
const bySlug = files => Object.fromEntries(Object.entries(files).map(([path, url]) => [slugOf(path), url]))

let LOGO_FILES = import.meta.glob('../assets/sponsors/logos-2x1/*.{jpg,jpeg,png,gif,svg,webp}', { eager: true, query: '?url', import: 'default' })
let APP_FILES = import.meta.glob('../assets/sponsors/in-app-4x1/*.{jpg,jpeg,png,gif,svg,webp}', { eager: true, query: '?url', import: 'default' })
LOGO_FILES = only(LOGO_FILES, 2)
APP_FILES = only(APP_FILES, 4)
export const SPONSOR_LOGOS = byName(LOGO_FILES)
export const SPONSOR_APP_IMAGES = byName(APP_FILES)

// Names / websites are made up from the file names (slug → [name, website]).
const BRANDS = {
  absolut: ['Absolut Vodka', 'www.absolut.com'], acehardware: ['Ace Hardware', 'www.acehardware.com'],
  aquafina: ['Aquafina', 'www.aquafina.com'], bmw: ['BMW', 'www.bmwusa.com'],
  buffalowildwings: ['Buffalo Wild Wings', 'www.buffalowildwings.com'], cabelas: ["Cabela's", 'www.cabelas.com'],
  callaway: ['Callaway Golf', 'www.callawaygolf.com'], cheeverconstruction: ['Cheever Construction', 'www.cheeverconstruction.com'],
  chickfila: ['Chick-fil-A', 'www.chick-fil-a.com'], chilis: ["Chili's Grill & Bar", 'www.chilis.com'],
  chrysler: ['Chrysler', 'www.chrysler.com'], clubcar: ['Club Car', 'www.clubcar.com'],
  corkcicle: ['Corkcicle', 'www.corkcicle.com'], dodge: ['Dodge', 'www.dodge.com'],
  drpepper: ['Dr Pepper', 'www.drpepper.com'], espncleveland: ['ESPN Cleveland', 'www.espncleveland.com'],
  fnbo: ['FNBO', 'www.fnbo.com'], hampton: ['Hampton Inn', 'www.hamptonbyhilton.com'],
  harleydavidson: ['Harley-Davidson', 'www.harley-davidson.com'], hausmannconstruction: ['Hausmann Construction', 'www.hausmannconstruction.com'],
  honda: ['Honda', 'www.honda.com'], hyvee: ['Hy-Vee', 'www.hy-vee.com'], jeep: ['Jeep', 'www.jeep.com'],
  kidwell: ['Kidwell', 'www.kidwell.com'], moo: ['MOO Printing', 'www.moo.com'], moose: ['Moose Lodge', 'www.mooseintl.org'],
  nelnet: ['Nelnet', 'www.nelnet.com'], nissan: ['Nissan', 'www.nissanusa.com'], olsson: ['Olsson', 'www.olsson.com'],
  pepsi: ['Pepsi', 'www.pepsi.com'], pgatour: ['PGA TOUR', 'www.pgatour.com'], pinnaclebank: ['Pinnacle Bank', 'www.pinnbank.com'],
  pxg: ['PXG', 'www.pxg.com'], raisingcanes: ["Raising Cane's", 'www.raisingcanes.com'], ram: ['Ram Trucks', 'www.ramtrucks.com'], rbc: ['RBC', 'www.rbc.com'],
}
const titleCase = slug => slug.replace(/^./, c => c.toUpperCase())

// Sponsors that have both a logo and an in-app image, as full mock sponsors.
// The contact is the prototype owner's own info.
const logos = bySlug(LOGO_FILES)
const apps = bySlug(APP_FILES)
export const SPONSOR_CONTACT = { contactName: 'Dane Stahr', contactEmail: 'dane@golfstatus.com', contactPhone: '(000) 000-0000' }
export const SPONSORS = Object.keys(logos).filter(slug => apps[slug]).sort().map(slug => ({
  name: BRANDS[slug]?.[0] ?? titleCase(slug),
  website: BRANDS[slug]?.[1] ?? `www.${slug}.com`,
  image: logos[slug],
  appImage: apps[slug],
  ...SPONSOR_CONTACT,
}))

// The n-th mock sponsor (cycles): name, website, both images and contact.
// Empty until images are dropped in, so screens keep their placeholders.
export const sponsorImages = n => (SPONSORS.length ? SPONSORS[n % SPONSORS.length] : {})

// An image for a sponsor identified by name/id. Each new key takes the next
// image from a shuffled list (random every page load), so different sponsors
// get different images until the pool runs out; the same key always gets the
// same one while the page is open. Falls back to `fallback` with no images.
const shuffled = list => [...list].sort(() => Math.random() - 0.5)
const picker = list => {
  const order = shuffled(list)
  const seen = new Map()
  return (key, fallback) => {
    if (!order.length) return fallback
    if (!seen.has(key)) seen.set(key, order[seen.size % order.length])
    return seen.get(key)
  }
}
export const sponsorLogoFor = picker(SPONSOR_LOGOS)
export const sponsorAppImageFor = picker(SPONSOR_APP_IMAGES)

// A whole sponsor (name, website, images, contact) for a key, shuffled the
// same way: different tournaments get different sponsors.
export const sponsorFor = picker(SPONSORS)
