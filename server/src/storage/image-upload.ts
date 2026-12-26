import { FileTypeValidator, ParseFilePipe } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { IMAGE_TYPES, MAX_IMAGE_SIZE } from '@vibely/shared'

const createImagePipe = (fileIsRequired: boolean) =>
  new ParseFilePipe({
    fileIsRequired,
    validators: [
      new FileTypeValidator({
        fileType: new RegExp(`^(${IMAGE_TYPES.join('|')})$`),
        overrideMimeType: true,
        errorMessage: 'Choose a JPEG, PNG, WebP or GIF image',
      }),
    ],
  })

export const imageInterceptor = () =>
  FileInterceptor('image', { limits: { fileSize: MAX_IMAGE_SIZE, files: 1 } })

export const optionalImage = createImagePipe(false)
export const requiredImage = createImagePipe(true)
