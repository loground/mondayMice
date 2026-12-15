import { useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ToonModel } from '../components/models/ToonModel'

const PRODUCTS = [
  {
    id: 'hoodie-logo-odin',
    name: 'hoodie monday mice logo odin',
    image: '/shop/hoodie-logo-odin-full.webp',
    zoomImage: '/shop/hoodie-logo-odin-detail.webp',
  },
  {
    id: 'hoodie-logo-dva',
    name: 'hoodie monday mice logo dva',
    image: '/shop/hoodie-logo-dva-full.webp',
    zoomImage: '/shop/hoodie-logo-dva-detail.webp',
  },
]

const SIZES = ['M', 'L']
const DEFAULT_SIZE = SIZES[0]
const PRICE = 7400
const DESCRIPTION = 'Состав: 100% одежда'
const IMAGE_SWIPE_THRESHOLD = 32

const formatPrice = (value) => `${value.toLocaleString('ru-RU')} ₽`

export function ShopPage({ onBack }) {
  const [hovered, setHovered] = useState(false)
  const [selectedSizes, setSelectedSizes] = useState(() =>
    PRODUCTS.reduce((sizes, product) => ({ ...sizes, [product.id]: DEFAULT_SIZE }), {}),
  )
  const [cartItems, setCartItems] = useState([])
  const [previewProduct, setPreviewProduct] = useState(null)
  const [loadedImages, setLoadedImages] = useState({})
  const [showingDetail, setShowingDetail] = useState({})
  const imageSwipe = useRef(null)
  const suppressImageClick = useRef(false)

  const cartTotal = cartItems.length * PRICE

  const telegramLink = useMemo(() => {
    const itemLines = cartItems.map((item) => `- ${item.name}, size ${item.size}`)
    const message = ['йо, я хочу купить эти предметы с сайта monday mice:', ...itemLines].join('\n')

    return `https://t.me/le3v1?text=${encodeURIComponent(message)}`
  }, [cartItems])

  const handleModelReady = () => {
    window.dispatchEvent(new CustomEvent('shop-model-ready'))
  }

  const addToCart = (product) => {
    if (product.soldOut) return

    setCartItems((items) => [
      ...items,
      {
        cartId: `${product.id}-${selectedSizes[product.id]}-${Date.now()}-${items.length}`,
        id: product.id,
        name: product.name,
        size: selectedSizes[product.id],
      },
    ])
  }

  const removeFromCart = (cartId) => {
    setCartItems((items) => items.filter((item) => item.cartId !== cartId))
  }

  const markImageLoaded = (src) => {
    setLoadedImages((loaded) => (loaded[src] ? loaded : { ...loaded, [src]: true }))
  }

  const startImageSwipe = (event) => {
    if (!event.isPrimary) return
    suppressImageClick.current = false

    if (event.pointerType !== 'touch' || !window.matchMedia('(max-width: 900px)').matches) return

    imageSwipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }

  const finishImageSwipe = (event, productId) => {
    const start = imageSwipe.current
    if (start?.id !== event.pointerId) return
    imageSwipe.current = null

    const distanceX = event.clientX - start.x
    const distanceY = event.clientY - start.y
    if (Math.abs(distanceX) < IMAGE_SWIPE_THRESHOLD || Math.abs(distanceX) <= Math.abs(distanceY)) return

    suppressImageClick.current = true
    setShowingDetail((images) => ({ ...images, [productId]: distanceX < 0 }))
  }

  return (
    <main className="shop-page" aria-label="Shop page">
      <header className="shop-page__header">
        <button
          type="button"
          className="shop-page__corner-model"
          onClick={onBack}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onPointerCancel={() => setHovered(false)}
          aria-label="Back"
        >
          <Canvas camera={{ position: [0, 0, 4.8], fov: 34 }} dpr={[1, 2]}>
            <ambientLight intensity={0.72} color="#f5f1e8" />
            <hemisphereLight intensity={0.86} color="#ffe2b5" groundColor="#9fb3d8" />
            <directionalLight position={[2.8, 3.2, 2]} intensity={1.1} color="#ffdcb2" />
            <directionalLight position={[-2, 1.8, -2.2]} intensity={0.55} color="#ccdcff" />
            <ToonModel
              modelPath="/newMouse.glb"
              hovered={hovered}
              selected
              animate
              snapToBasePose
              onReady={handleModelReady}
            />
          </Canvas>
        </button>
      </header>

      <section className="shop-page__content">
        <div className="shop-page__catalog" aria-label="Monday mice shop">
          <div className="shop-page__grid">
            {PRODUCTS.map((product) => (
              <article className="shop-card" key={product.id}>
                <button
                  className={`shop-card__image-wrap ${
                    loadedImages[product.image] && loadedImages[product.zoomImage] ? 'is-loaded' : 'is-loading'
                  }${showingDetail[product.id] ? ' is-showing-detail' : ''}`}
                  type="button"
                  onPointerDown={startImageSwipe}
                  onPointerUp={(event) => finishImageSwipe(event, product.id)}
                  onPointerCancel={(event) => {
                    if (imageSwipe.current?.id === event.pointerId) imageSwipe.current = null
                  }}
                  onClick={(event) => {
                    if (event.detail === 0 || !suppressImageClick.current) setPreviewProduct(product)
                    suppressImageClick.current = false
                  }}
                  aria-label={`Открыть фото ${product.name}`}
                >
                  <img
                    className={`shop-card__image shop-card__image--base ${
                      loadedImages[product.image] ? 'is-loaded' : ''
                    }`}
                    src={product.image}
                    alt={product.name}
                    onLoad={() => markImageLoaded(product.image)}
                  />
                  <img
                    className={`shop-card__image shop-card__image--zoom ${
                      loadedImages[product.zoomImage] ? 'is-loaded' : ''
                    }`}
                    src={product.zoomImage}
                    alt=""
                    aria-hidden="true"
                    onLoad={() => markImageLoaded(product.zoomImage)}
                  />
                  {product.soldOut ? (
                    <img className="shop-card__sold-out" src="/shop/sold-out.png" alt="Sold out" />
                  ) : null}
                </button>
                <div className="shop-card__info">
                  <div>
                    <h2 className="shop-card__name">{product.name}</h2>
                    <p className="shop-card__price">{formatPrice(PRICE)}</p>
                    <p className="shop-card__description">{DESCRIPTION}</p>
                  </div>
                  <label className="shop-card__size">
                    <span>размер</span>
                    <select
                      value={selectedSizes[product.id]}
                      disabled={product.soldOut}
                      onChange={(event) =>
                        setSelectedSizes((sizes) => ({
                          ...sizes,
                          [product.id]: event.target.value,
                        }))
                      }
                    >
                      {SIZES.map((size) => (
                        <option value={size} key={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="shop-card__add"
                    type="button"
                    disabled={product.soldOut}
                    onClick={() => addToCart(product)}
                  >
                    {product.soldOut ? 'sold out' : 'добавить в корзину'}
                  </button>
                </div>
              </article>
            ))}
          </div>

          <aside className="shop-cart" aria-label="Cart">
            <div className="shop-cart__header">
              <h2>корзина</h2>
              <span>{cartItems.length}</span>
            </div>

            {cartItems.length > 0 ? (
              <ul className="shop-cart__items">
                {cartItems.map((item) => (
                  <li className="shop-cart__item" key={item.cartId}>
                    <span>
                      {item.name}
                      <small>{item.size}</small>
                    </span>
                    <button type="button" onClick={() => removeFromCart(item.cartId)} aria-label={`Убрать ${item.name}`}>
                      убрать
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="shop-cart__empty">добавь предмет в корзину</p>
            )}

            <div className="shop-cart__total">
              <span>total</span>
              <strong>{formatPrice(cartTotal)}</strong>
            </div>

            {cartItems.length > 0 ? (
              <a className="shop-cart__proceed" href={telegramLink} target="_blank" rel="noreferrer">
                оформить заказ
              </a>
            ) : (
              <button className="shop-cart__proceed" type="button" disabled>
                оформить заказ
              </button>
            )}
          </aside>
        </div>
      </section>

      {previewProduct ? (
        <div
          className="shop-preview"
          role="dialog"
          aria-modal="true"
          aria-label={`Фото ${previewProduct.name}`}
          onClick={() => setPreviewProduct(null)}
        >
          <div className="shop-preview__panel" onClick={(event) => event.stopPropagation()}>
            <button
              className="shop-preview__close"
              type="button"
              onClick={() => setPreviewProduct(null)}
              aria-label="Закрыть"
            />
            <div className="shop-preview__images">
              {[previewProduct.image, previewProduct.zoomImage].map((src, index) => (
                <div
                  className={`shop-preview__image-wrap ${loadedImages[src] ? 'is-loaded' : 'is-loading'}`}
                  key={src}
                >
                  <img
                    className={loadedImages[src] ? 'is-loaded' : ''}
                    src={src}
                    alt={index === 0 ? previewProduct.name : `${previewProduct.name} close up`}
                    onLoad={() => markImageLoaded(src)}
                  />
                  {previewProduct.soldOut ? (
                    <img className="shop-preview__sold-out" src="/shop/sold-out.png" alt="Sold out" />
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </main>
  )
}
