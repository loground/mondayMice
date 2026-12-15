import { ModelSlot } from '../components/ModelSlot'
import './PatsanyPage.css'

const thumbnails = import.meta.glob('../assets/patsany/thumb/*.jpg', {
  eager: true,
  import: 'default',
})
const fullImages = import.meta.glob('../assets/patsany/full/*.jpg', {
  eager: true,
  import: 'default',
})
// The portrait scans store their rotation in the JPEG metadata.
const landscapePhotos = new Set([
  'r1-05908-000a_0001.jpg',
  'r1-05908-001a.jpg',
  'r1-05908-002a.jpg',
  'r1-05908-005a.jpg',
  'r1-05908-008a.jpg',
  'r1-05908-009a.jpg',
  'r1-05908-015a.jpg',
  'r1-05908-016a.jpg',
  'r1-05908-024a.jpg',
])

const photos = Object.keys(thumbnails).sort().map((path) => {
  const landscape = landscapePhotos.has(path.split('/').at(-1))
  return {
    thumbnail: thumbnails[path],
    full: fullImages[path.replace('/thumb/', '/full/')],
    width: landscape ? 720 : 482,
    height: landscape ? 482 : 720,
    fullWidth: landscape ? 2200 : 1474,
  }
})

export function PatsanyPage({ onBack }) {
  return (
    <main className="patsany-page" aria-label="Project photo gallery">
      <header className="patsany-page__header">
        <ModelSlot
          ariaLabel="Back to gallery"
          className="tv tv--corner"
          modelPath="/tv.glb"
          modelType="tv"
          tiltSign={1}
          mode="regular"
          selected
          forceBackVideo
          onToggle={onBack}
        />
      </header>

      <div className="patsany-page__photos">
        <div className="patsany-page__grid">
          {photos.map((photo, index) => (
            <img
              key={photo.thumbnail}
              src={photo.thumbnail}
              srcSet={`${photo.thumbnail} ${photo.width}w, ${photo.full} ${photo.fullWidth}w`}
              sizes="auto, 100vw"
              alt={`Project photo ${index + 1}`}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      </div>
    </main>
  )
}
