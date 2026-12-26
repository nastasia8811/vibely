import { FileTypeValidator, ParseFilePipe } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { IMAGE_TYPES, MAX_IMAGE_SIZE } from '@vibely/shared'

export const imageInterceptor = (field: string) =>
  FileInterceptor(field, { limits: { fileSize: MAX_IMAGE_SIZE, files: 1 } })

export const imagePipe = new ParseFilePipe({
  fileIsRequired: false,
  validators: [
    new FileTypeValidator({
      fileType: new RegExp(`^(${IMAGE_TYPES.join('|')})$`),
      overrideMimeType: true,
      errorMessage: 'Choose a JPEG, PNG, WebP or GIF image',
    }),
  ],
})
