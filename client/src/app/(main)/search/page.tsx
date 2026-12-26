import { PageTitle } from '@/components/page-title'
import { SearchResults } from '@/components/search-results'

export default async function SearchPage({ searchParams }: PageProps<'/search'>) {
  const { q } = await searchParams
  const search = String(q ?? '').trim()

  return (
    <div className='flex flex-col gap-6'>
      <PageTitle>{search ? `Results for "${search}"` : 'Search'}</PageTitle>
      {search ? (
        <SearchResults search={search} />
      ) : (
        <p>Type a name or a word in the search field.</p>
      )}
    </div>
  )
}
