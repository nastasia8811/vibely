import type { ChangeEvent } from 'react'
import { IMAGE_TYPES } from '@vibely/shared'

interface ImagePickerProps {
  label: string
  onPick: (file: File) => void
}

export function ImagePicker({ label, onPick }: ImagePickerProps) {
  function handleChange({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0]
    if (file) onPick(file)
    target.value = ''
  }

  return (
    <label className='cursor-pointer rounded-full font-semibold text-berry hover:underline has-focus-visible:outline-2'>
      {label}
      <input
        type='file'
        accept={IMAGE_TYPES.join(',')}
        onChange={handleChange}
        className='sr-only'
      />
    </label>
  )
}
