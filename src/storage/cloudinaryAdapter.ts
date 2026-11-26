import path from 'path'
import { v2 as cloudinary } from 'cloudinary'
import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'

type ResourceType = 'image' | 'video' | 'raw'
const IMAGE = new Set([
  'jpg',
  'jpeg',
  'png',
  'gif',
  'webp',
  'avif',
  'svg',
  'bmp',
  'tiff',
  'ico',
  'heic',
])
const VIDEO = new Set(['mp4', 'mov', 'webm', 'mkv', 'avi', 'mp3', 'wav', 'ogg', 'm4a'])

const resourceType = (file: string): ResourceType => {
  const ext = path.extname(file).slice(1).toLowerCase()
  return IMAGE.has(ext) ? 'image' : VIDEO.has(ext) ? 'video' : 'raw'
}
// Cloudinary keeps the extension in the public_id only for raw files
const toPublicId = (key: string) =>
  resourceType(key) === 'raw' ? key : key.replace(/\.[^/.]+$/, '')
const joinKey = (prefix: string | undefined, filename: string) =>
  [prefix, filename].filter(Boolean).join('/')

export const cloudinaryAdapter = (opts: {
  cloudName: string
  apiKey: string
  apiSecret: string
}): Adapter => {
  cloudinary.config({
    cloud_name: opts.cloudName,
    api_key: opts.apiKey,
    api_secret: opts.apiSecret,
    secure: true,
  })
  const urlFor = (key: string) =>
    `https://res.cloudinary.com/${opts.cloudName}/${resourceType(key)}/upload/${key}`

  return ({ prefix }) => ({
    name: 'cloudinary',

    handleUpload: async ({ file, storageFilePath }) => {
      await new Promise<void>((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            {
              public_id: toPublicId(storageFilePath),
              resource_type: resourceType(storageFilePath),
              overwrite: true,
              invalidate: true,
            },
            (err) => (err ? reject(err) : resolve()),
          )
          .end(file.buffer)
      })
    },

    handleDelete: async ({ storageFilePath }) => {
      await cloudinary.uploader.destroy(toPublicId(storageFilePath), {
        resource_type: resourceType(storageFilePath),
        invalidate: true,
      })
    },

    generateURL: ({ filename, prefix: docPrefix }) =>
      urlFor(joinKey(docPrefix ?? prefix, filename)),

    // Used when requests go through Payload, so its access control still applies
    staticHandler: async (_req, { params }) => {
      const res = await fetch(urlFor(joinKey(params.prefix ?? prefix, params.filename)))
      if (!res.ok) return new Response('Not found', { status: 404 })
      return new Response(res.body, {
        headers: {
          'content-type': res.headers.get('content-type') ?? 'application/octet-stream',
          'cache-control': 'public, max-age=31536000, immutable',
        },
      })
    },
  })
}
