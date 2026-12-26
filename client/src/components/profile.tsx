'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import type { UserProfile } from '@vibely/shared'
import { useMe } from '@/lib/auth'
import { useUserPosts } from '@/lib/posts'
import { useProfile } from '@/lib/users'
import { Avatar } from './avatar'
import { Button, buttonClass } from './button'
import { FollowButton } from './follow-button'
import { FollowingDialog } from './following-dialog'
import { LoadError } from './load-error'
import { PostList } from './post-list'
import { ProfileForm } from './profile-form'

export function Profile({ username }: { username: string }) {
  const { data: me } = useMe()
  const { data: profile, error, isPending, refetch } = useProfile(username)
  const posts = useUserPosts(username)

  if (isPending) return <p role='status'>Loading profile</p>
  if (!profile) return <LoadError error={error} retry={() => void refetch()} />

  return (
    <>
      <div className='relative h-40 overflow-hidden rounded-2xl bg-aqua sm:h-52'>
        {profile.headerUrl && (
          <Image
            src={profile.headerUrl}
            alt=''
            fill
            sizes='(max-width: 672px) 100vw, 640px'
            className='object-cover'
          />
        )}
      </div>
      <Avatar user={profile} className='-mt-14 ml-4 size-28 border-4 border-white text-4xl' />
      {me?.id === profile.id ? (
        <OwnDetails profile={profile} />
      ) : (
        <OtherDetails profile={profile} />
      )}
      <h2 className='mt-8 text-lg font-semibold'>Posts</h2>
      <PostList query={posts} emptyText='No posts yet.' />
    </>
  )
}

function Names({ displayName, username }: UserProfile) {
  return (
    <div>
      <h1 className='font-display text-2xl font-semibold wrap-anywhere'>{displayName}</h1>
      <p className='text-muted'>@{username}</p>
    </div>
  )
}

function OwnDetails({ profile }: { profile: UserProfile }) {
  const [isEditing, setIsEditing] = useState(false)
  const [isListOpen, setIsListOpen] = useState(false)

  if (isEditing) {
    return (
      <div className='mt-4'>
        <ProfileForm profile={profile} onClose={() => setIsEditing(false)} />
      </div>
    )
  }

  return (
    <div className='mt-4 flex flex-col gap-4'>
      <Names {...profile} />
      <p className='flex gap-5'>
        <button onClick={() => setIsListOpen(true)} className='text-berry hover:underline'>
          <strong>{profile.followingCount}</strong> following
        </button>
        <span>
          <strong>{profile.followersCount}</strong> followers
        </span>
      </p>
      <div className='flex'>
        <Button variant='secondary' onClick={() => setIsEditing(true)}>
          Edit profile
        </Button>
      </div>
      {isListOpen && <FollowingDialog onClose={() => setIsListOpen(false)} />}
    </div>
  )
}

function OtherDetails({ profile }: { profile: UserProfile }) {
  return (
    <div className='mt-4 flex flex-col gap-4'>
      <Names {...profile} />
      <p className='flex gap-5'>
        <span>
          <strong>{profile.followingCount}</strong> following
        </span>
        <span>
          <strong>{profile.followersCount}</strong> followers
        </span>
      </p>
      <div className='flex gap-3'>
        <FollowButton username={profile.username} isFollowing={profile.isFollowing} />
        <Link href={`/messages/${profile.username}`} className={buttonClass('secondary')}>
          Message
        </Link>
      </div>
    </div>
  )
}
