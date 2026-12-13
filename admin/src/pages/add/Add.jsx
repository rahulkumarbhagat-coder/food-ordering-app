import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ImagePlus, Plus, Trash2, UploadCloud, UtensilsCrossed } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import useToast from '../../hooks/useToast'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import { createFood } from '../../api/client'
import { CATEGORIES, MAX_IMAGE_MB } from '../../config'
import { formatPrice } from '../../utils/format'
import './add.scss'

const EMPTY = { name: '', description: '', category: CATEGORIES[0], price: '' }
const DESC_MAX = 160

const Add = () => {
  useDocumentTitle('Add dish')
  const toast = useToast()
  const ids = { name: useId(), description: useId(), category: useId(), price: useId(), image: useId() }

  const [data, setData] = useState(EMPTY)
  // The file and its preview URL travel together so they can never disagree.
  const [picked, setPicked] = useState(null) // { file, url } | null
  const pickedRef = useRef(null)
  const file = picked?.file ?? null
  const preview = picked?.url ?? ''
  const [dragging, setDragging] = useState(false)
  const [imageError, setImageError] = useState('')
  const [busy, setBusy] = useState(false)
  const fileInput = useRef(null)
  const nameInput = useRef(null)

  // Object URLs must be revoked or they leak for the life of the tab.
  const setPickedFile = (next) => {
    if (pickedRef.current) URL.revokeObjectURL(pickedRef.current.url)
    pickedRef.current = next ? { file: next, url: URL.createObjectURL(next) } : null
    setPicked(pickedRef.current)
  }

  useEffect(
    () => () => {
      if (pickedRef.current) URL.revokeObjectURL(pickedRef.current.url)
    },
    [],
  )

  const onChange = (event) => setData((d) => ({ ...d, [event.target.name]: event.target.value }))

  const takeFile = (candidate) => {
    if (!candidate) return
    if (!candidate.type.startsWith('image/')) {
      setImageError('That file is not an image. Use a JPG, PNG or WebP.')
      return
    }
    if (candidate.size > MAX_IMAGE_MB * 1024 * 1024) {
      setImageError(`That image is over ${MAX_IMAGE_MB} MB. Pick a smaller one.`)
      return
    }
    setImageError('')
    setPickedFile(candidate)
  }

  const clearFile = () => {
    setPickedFile(null)
    if (fileInput.current) fileInput.current.value = ''
  }

  const onDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    takeFile(event.dataTransfer.files?.[0])
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (!file) {
      setImageError('Add a photo of the dish first.')
      fileInput.current?.focus()
      return
    }
    setBusy(true)
    try {
      const body = new FormData()
      body.append('name', data.name.trim())
      body.append('description', data.description.trim())
      body.append('price', Number(data.price))
      body.append('category', data.category)
      body.append('image', file)
      await createFood(body)
      toast.success(`“${data.name.trim()}” is on the menu.`)
      setData(EMPTY)
      clearFile()
      window.scrollTo({ top: 0 })
      nameInput.current?.focus({ preventScroll: true })
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Menu" title="Add a new dish">
        Upload a photo, set a price and it appears on the storefront straight away.
      </PageHeader>

      <div className="add">
        <form className="add__form card" onSubmit={onSubmit}>
          <div className="field">
            <span className="field__label" id={`${ids.image}-label`}>
              Photo
            </span>
            <div
              className={`drop ${dragging ? 'is-dragging' : ''} ${imageError ? 'has-error' : ''} ${preview ? 'has-image' : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              <input
                ref={fileInput}
                id={ids.image}
                className="drop__input"
                type="file"
                accept="image/*"
                aria-labelledby={`${ids.image}-label`}
                aria-describedby={imageError ? `${ids.image}-error` : undefined}
                onChange={(e) => takeFile(e.target.files?.[0])}
              />
              {preview ? (
                <>
                  <img className="drop__preview" src={preview} alt="Selected dish" />
                  <div className="drop__bar">
                    <span className="drop__file" title={file.name}>
                      {file.name}
                    </span>
                    <label htmlFor={ids.image} className="btn btn--ghost btn--sm">
                      Replace
                    </label>
                    <button type="button" className="icon-btn icon-btn--danger" onClick={clearFile} aria-label="Remove photo">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </>
              ) : (
                <label htmlFor={ids.image} className="drop__prompt">
                  <span className="drop__icon" aria-hidden="true">
                    <UploadCloud size={28} />
                  </span>
                  <strong>Tap to choose a photo</strong>
                  <span>or drag and drop · up to {MAX_IMAGE_MB}&nbsp;MB</span>
                </label>
              )}
            </div>
            {imageError && (
              <p className="field__error" id={`${ids.image}-error`} role="alert">
                {imageError}
              </p>
            )}
          </div>

          <div className="field">
            <label className="field__label" htmlFor={ids.name}>
              Dish name
            </label>
            <input
              ref={nameInput}
              id={ids.name}
              className="input"
              name="name"
              value={data.name}
              onChange={onChange}
              placeholder="e.g. Greek salad"
              maxLength={60}
              autoComplete="off"
              required
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor={ids.description}>
              Description
            </label>
            <textarea
              id={ids.description}
              className="input"
              name="description"
              value={data.description}
              onChange={onChange}
              placeholder="A short, appetising line about the dish"
              maxLength={DESC_MAX}
              rows={4}
              required
            />
            <div className="field__meta">
              <span className="field__hint">Shown under the name on the storefront.</span>
              <span className="field__hint" aria-live="off">
                {data.description.length}/{DESC_MAX}
              </span>
            </div>
          </div>

          <div className="add__row">
            <div className="field">
              <label className="field__label" htmlFor={ids.category}>
                Category
              </label>
              <select id={ids.category} className="input" name="category" value={data.category} onChange={onChange}>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field__label" htmlFor={ids.price}>
                Price
              </label>
              <div className="add__price">
                <span aria-hidden="true">₹</span>
                <input
                  id={ids.price}
                  className="input"
                  name="price"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  value={data.price}
                  onChange={onChange}
                  placeholder="0"
                  required
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy}>
            {busy ? <span className="spinner" aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}
            {busy ? 'Adding…' : 'Add to menu'}
          </button>
        </form>

        <aside className="add__aside" aria-label="Preview">
          <p className="add__aside-label">Live preview</p>
          <article className="preview card">
            <div className="preview__media">
              {preview ? (
                <img src={preview} alt="" />
              ) : (
                <span className="preview__empty" aria-hidden="true">
                  <ImagePlus size={30} />
                </span>
              )}
              <span className="chip chip--brand preview__cat">{data.category}</span>
            </div>
            <div className="preview__body">
              <div className="preview__top">
                <h2 className={data.name ? '' : 'is-placeholder'}>{data.name.trim() || 'Dish name'}</h2>
                <span className="preview__price">{data.price ? formatPrice(data.price) : '₹0'}</span>
              </div>
              <p className={data.description ? '' : 'is-placeholder'}>
                {data.description.trim() || 'Your description will show up here.'}
              </p>
            </div>
          </article>
          <p className="add__aside-note">
            <UtensilsCrossed size={16} aria-hidden="true" /> Approximate look: the storefront styles this card its own way.
          </p>
          <Link to="/list" className="add__aside-link">
            View the current menu
          </Link>
        </aside>
      </div>
    </div>
  )
}

export default Add
