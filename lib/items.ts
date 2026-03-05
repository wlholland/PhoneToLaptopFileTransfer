import { getRedis } from './redis'
import { ITEM_TTL } from './constants'
import { v4 as uuidv4 } from 'uuid'

export type ItemType = 'file' | 'link'

export interface Item {
  id: string
  type: ItemType
  name?: string
  mime?: string
  size?: number
  url?: string
  createdAt: number
}

export interface FileItem extends Item {
  type: 'file'
  name: string
  mime: string
  size: number
}

export interface LinkItem extends Item {
  type: 'link'
  url: string
}

export async function saveFile(params: {
  name: string
  mime: string
  size: number
  data: Buffer
}): Promise<FileItem> {
  const id = uuidv4()
  const createdAt = Date.now()
  const base64 = params.data.toString('base64')
  const redis = getRedis()

  const pipeline = redis.pipeline()
  pipeline.hset(`item:${id}`, {
    type: 'file',
    name: params.name,
    mime: params.mime,
    size: String(params.size),
    data: base64,
    createdAt: String(createdAt),
  })
  pipeline.expire(`item:${id}`, ITEM_TTL)
  pipeline.sadd('items', id)
  await pipeline.exec()

  return { id, type: 'file', name: params.name, mime: params.mime, size: params.size, createdAt }
}

export async function saveLink(url: string): Promise<LinkItem> {
  const id = uuidv4()
  const createdAt = Date.now()
  const redis = getRedis()

  const pipeline = redis.pipeline()
  pipeline.hset(`item:${id}`, {
    type: 'link',
    url,
    createdAt: String(createdAt),
  })
  pipeline.expire(`item:${id}`, ITEM_TTL)
  pipeline.sadd('items', id)
  await pipeline.exec()

  return { id, type: 'link', url, createdAt }
}

export async function listItems(): Promise<Item[]> {
  const redis = getRedis()
  const ids = await redis.smembers('items')
  if (ids.length === 0) return []

  const pipeline = redis.pipeline()
  ids.forEach(id => pipeline.hgetall(`item:${id}`))
  const results = await pipeline.exec()

  const valid: Item[] = []
  const expired: string[] = []

  results?.forEach(([err, data], i) => {
    const raw = data as Record<string, string> | null
    if (!err && raw && raw.type) {
      const base: Item = {
        id: ids[i],
        type: raw.type as ItemType,
        createdAt: Number(raw.createdAt),
      }
      if (raw.type === 'file') {
        valid.push({ ...base, name: raw.name, mime: raw.mime, size: Number(raw.size) })
      } else {
        valid.push({ ...base, url: raw.url })
      }
    } else {
      expired.push(ids[i])
    }
  })

  if (expired.length > 0) {
    await redis.srem('items', ...expired)
  }

  return valid.sort((a, b) => b.createdAt - a.createdAt)
}

export async function getFileData(id: string): Promise<{ data: Buffer; mime: string; name: string; size: number } | null> {
  const raw = await getRedis().hgetall(`item:${id}`)
  if (!raw || raw.type !== 'file' || !raw.data) return null
  return {
    data: Buffer.from(raw.data, 'base64'),
    mime: raw.mime,
    name: raw.name,
    size: Number(raw.size),
  }
}

export async function deleteItem(id: string): Promise<void> {
  const redis = getRedis()
  const pipeline = redis.pipeline()
  pipeline.del(`item:${id}`)
  pipeline.srem('items', id)
  await pipeline.exec()
}
