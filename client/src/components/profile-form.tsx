import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { MAX_IMAGE_SIZE, updateProfileSchema } from '@vibely/shared'
import type { UserProfile } from '@vibely/shared'
import { useForm } from '@/lib/use-form'
import { updateProfile, useUpdateImage } from '@/lib/users'
import { FormError } from './auth-page'
import { Button } from './button'
import { Field } from './field'
import { ImagePicker } from './image-picker'

const TOO_BIG = new Error('This photo is larger than 4 MB. Choose a smaller one.')

interface ProfileFormProps {
  profile: UserProfile
  onClose: () => void
}

export function ProfileForm({ profile, onClose }: ProfileFormProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const avatar = useUpdateImage('avatar')
  const header = useUpdateImage('header')
  const isTooBig = [avatar, header].some(({ variables }) => (variables?.size ?? 0) > MAX_IMAGE_SIZE)
  const imageError = isTooBig ? TOO_BIG : (avatar.error ?? header.error)

  const form = useForm({
    schema: updateProfileSchema,
    submit: updateProfile,
    onSuccess: async (_result, { username }) => {
      await queryClient.invalidateQueries({ queryKey: ['me'] })
      if (username && username !== profile.username) router.replace(`/users/${username}`)
      await queryClient.invalidateQueries({ queryKey: ['posts'] })
      await queryClient.invalidateQueries({ queryKey: ['users'] })
      onClose()
    },
  })

  return (
    <form onSubmit={form.onSubmit} noValidate className='flex flex-col gap-5'>
      <div className='flex flex-wrap items-center gap-6'>
        <ImagePicker label='Change photo' onPick={avatar.mutate} />
        <ImagePicker label='Change header' onPick={header.mutate} />
        {(avatar.isPending || header.isPending) && <span role='status'>Uploading</span>}
      </div>
      <FormError error={imageError} />
      <Field
        label='Display name'
        name='displayName'
        defaultValue={profile.displayName}
        error={form.fieldErrors.displayName}
      />
      <Field
        label='Username'
        name='username'
        autoCapitalize='none'
        defaultValue={profile.username}
        error={form.fieldErrors.username}
      />
      <FormError error={form.error} />
      <div className='flex gap-3'>
        <Button isPending={form.isPending}>Save</Button>
        <Button type='button' variant='secondary' onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
